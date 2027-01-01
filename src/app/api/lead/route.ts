import { NextResponse } from "next/server";
import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { leadSchema } from "@/lib/schema";
import { digitsOnly } from "@/lib/phone";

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
 * Лимиты частоты заявок в памяти процесса (одного сервера достаточно):
 * не больше 20 в минуту с одного IP и не больше 5 в минуту с одного телефона.
 * Раньше был только жёсткий лимит 5/мин по IP — на мобильных операторах с общим
 * NAT-адресом это могло блокировать настоящие заявки с телефона.
 */
const leadHits = new Map<string, number[]>();

function hitLimit(key: string, maxPerWindow: number): boolean {
  const now = Date.now();
  const windowMs = 60_000;

  const recent = (leadHits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  leadHits.set(key, recent);

  if (leadHits.size > 5000) leadHits.clear();

  return recent.length > maxPerWindow;
}

function isRateLimited(request: Request, phoneDigits: string): boolean {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return hitLimit(`ip:${ip}`, 20) || hitLimit(`phone:${phoneDigits}`, 5);
}

async function postToTelegram(token: string, payload: Record<string, string>) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Telegram responded with ${res.status}`);
  }
}

async function sendTelegram(htmlText: string, plainText: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  try {
    await postToTelegram(token, { chat_id: chatId, text: htmlText, parse_mode: "HTML" });
    return true;
  } catch (firstError) {
    // HTML-сообщение отклонено (парсинг/временный сбой) — повторяем обычным текстом
    console.warn(
      "Telegram HTML delivery failed, retrying with plain text:",
      firstError instanceof Error ? firstError.message : String(firstError)
    );
    await new Promise((resolve) => setTimeout(resolve, 700));
    await postToTelegram(token, { chat_id: chatId, text: plainText });
    return true;
  }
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
    signal: AbortSignal.timeout(8000),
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

  if (isRateLimited(request, digitsOnly(phone))) {
    return NextResponse.json(
      { error: "Слишком много заявок за одну минуту. Попробуйте позвонить мастеру напрямую." },
      { status: 429 }
    );
  }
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
      sendTelegram(htmlText, plainText),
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
      console.warn(
        `Lead #${number} saved to fallback file (Telegram/email unavailable), ua=${request.headers.get("user-agent")?.slice(0, 80) ?? "-"}`
      );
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
