import { NextResponse } from "next/server";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { leadSchema } from "@/lib/schema";

export const runtime = "nodejs";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Порядковый номер заявки: последний выданный номер хранится в data/lead-counter.json.
 * Папка data/ исключена из Git, счётчик живёт на том же сервере, что и сайт.
 */
async function nextLeadNumber(): Promise<number> {
  const dir = path.join(process.cwd(), "data");
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, "lead-counter.json");

  let last = 0;
  try {
    const parsed = JSON.parse(await readFile(file, "utf8")) as { last?: number };
    if (typeof parsed.last === "number" && parsed.last >= 0) last = parsed.last;
  } catch {
    // Файла счётчика ещё нет или он повреждён — начинаем с первой заявки
  }

  const next = last + 1;
  await writeFile(file, JSON.stringify({ last: next }), "utf8");
  return next;
}

/**
 * Простой лимит частоты заявок в памяти процесса: 5 в минуту с одного IP.
 * Для одного сервера этого достаточно; при нескольких копиях сайта нужен общий стор (Redis и т.п.).
 */
const leadHits = new Map<string, number[]>();

function isRateLimited(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const windowMs = 60_000;
  const maxPerWindow = 5;

  const recent = (leadHits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  leadHits.set(ip, recent);

  if (leadHits.size > 2000) leadHits.clear();

  return recent.length > maxPerWindow;
}

async function sendTelegram(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Telegram responded with ${res.status}`);
  }
  return true;
}

async function sendEmail(text: string, subject: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL ?? "Заявка с сайта <onboarding@resend.dev>";
  if (!apiKey || !to) return false;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Resend responded with ${res.status}`);
  }
  return true;
}

export async function POST(request: Request) {
  // Отсекаем заведомо огромные тела до парсинга JSON
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    return NextResponse.json({ error: "Слишком большая заявка" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  // Простая ловушка для ботов: поле скрыто от пользователя
  if (body && typeof body === "object" && "website" in body && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true });
  }

  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: "Слишком много заявок за одну минуту. Попробуйте позвонить мастеру напрямую." },
      { status: 429 }
    );
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Проверьте поля формы",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { name, phone, equipment, problem } = parsed.data;
  const createdAt = new Date().toISOString();

  let number: number;
  try {
    number = await nextLeadNumber();
  } catch (error) {
    console.error("Lead number allocation failed:", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку. Пожалуйста, позвоните или напишите в мессенджер." },
      { status: 502 }
    );
  }

  const plainText = [
    `Новая заявка №${number} с сайта (ремонт техники, Ставрополь и Михайловск)`,
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Техника: ${equipment}`,
    `Проблема: ${problem || "не указана"}`,
    `Время: ${createdAt}`,
  ].join("\n");

  const htmlText = [
    `<b>Новая заявка №${number} с сайта</b> (Ставрополь и Михайловск)`,
    `Имя: ${escapeHtml(name)}`,
    `Телефон: ${escapeHtml(phone)}`,
    `Техника: ${escapeHtml(equipment)}`,
    `Проблема: ${escapeHtml(problem || "не указана")}`,
  ].join("\n");

  try {
    // Основной канал — Telegram-бот (настраивается TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID).
    // Email через Resend — необязательный запасной канал, если настроен.
    const attempts = await Promise.allSettled([
      sendTelegram(htmlText),
      sendEmail(plainText, `Заявка №${number} на ремонт: ${equipment} — ${name}`),
    ]);

    attempts.forEach((attempt, index) => {
      if (attempt.status === "rejected") {
        console.error(`Lead channel ${index} failed:`, attempt.reason);
      }
    });

    const autoSent = attempts.some(
      (attempt) => attempt.status === "fulfilled" && attempt.value === true
    );

    if (!autoSent) {
      // Telegram не настроен или недоступен: сохраняем заявку на сервере, чтобы она не потерялась.
      const dir = path.join(process.cwd(), "data");
      await mkdir(dir, { recursive: true });
      await appendFile(
        path.join(dir, "leads.jsonl"),
        JSON.stringify({ number, createdAt, name, phone, equipment, problem: problem ?? "" }) + "\n",
        "utf8"
      );
    }

    return NextResponse.json({ ok: true, autoSent, number });
  } catch (error) {
    console.error("Lead delivery failed:", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку. Пожалуйста, позвоните или напишите в мессенджер." },
      { status: 502 }
    );
  }
}
