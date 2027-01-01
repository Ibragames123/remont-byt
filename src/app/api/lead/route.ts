import { NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { leadSchema } from "@/lib/schema";
import { CONTACT } from "@/lib/constants";

export const runtime = "nodejs";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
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

/**
 * Официальный MAX Bot API: POST https://platform-api2.max.ru/messages?user_id=…
 * Токен передаётся в заголовке Authorization (без Bearer).
 * user_id мастера получается из событий бота (GET /updates после первого сообщения боту),
 * chat_id — для группового чата с ботом.
 */
async function sendMaxBot(text: string) {
  const token = process.env.MAX_BOT_TOKEN;
  const userId = process.env.MAX_USER_ID;
  const chatId = process.env.MAX_CHAT_ID;
  if (!token || (!userId && !chatId)) return false;

  const target = userId
    ? `user_id=${encodeURIComponent(userId)}`
    : `chat_id=${encodeURIComponent(chatId as string)}`;

  const res = await fetch(`https://platform-api2.max.ru/messages?${target}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`MAX Bot responded with ${res.status}`);
  }
  return true;
}

/**
 * WhatsApp через Green-API: инстанс привязан к аккаунту WhatsApp мастера по QR-коду,
 * сервер отправляет сообщение на его номер автоматически.
 */
async function sendWhatsAppGreen(text: string) {
  const instanceId = process.env.GREEN_API_INSTANCE_ID;
  const token = process.env.GREEN_API_TOKEN;
  if (!instanceId || !token) return false;

  const to = process.env.WHATSAPP_TO || `${CONTACT.phoneRaw}@c.us`;

  const res = await fetch(
    `https://api.greenapi.com/waInstance${instanceId}/sendMessage/${token}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId: to, message: text }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`Green-API responded with ${res.status}`);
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
  const createdAt = new Date().toISOString();

  const plainText = [
    "Новая заявка с сайта (ремонт техники, Ставрополь и Михайловск)",
    `Имя: ${name}`,
    `Телефон: ${phone}`,
    `Техника: ${equipment}`,
    `Проблема: ${problem || "не указана"}`,
    `Время: ${createdAt}`,
  ].join("\n");

  const htmlText = [
    "<b>Новая заявка с сайта</b> (Ставрополь и Михайловск)",
    `Имя: ${escapeHtml(name)}`,
    `Телефон: ${escapeHtml(phone)}`,
    `Техника: ${escapeHtml(equipment)}`,
    `Проблема: ${escapeHtml(problem || "не указана")}`,
  ].join("\n");

  try {
    // Все настроенные каналы срабатывают параллельно и независимо:
    // падение одного не блокирует остальные.
    const attempts = await Promise.allSettled([
      sendTelegram(htmlText),
      sendMaxBot(plainText),
      sendWhatsAppGreen(plainText),
      sendEmail(plainText, `Заявка на ремонт: ${equipment} — ${name}`),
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
      // Ни один канал не настроен или все недоступны: сохраняем на сервере.
      // Форма дополнительно предложит посетителю отправить заявку через WhatsApp/MAX.
      const dir = path.join(process.cwd(), "data");
      await mkdir(dir, { recursive: true });
      await appendFile(
        path.join(dir, "leads.jsonl"),
        JSON.stringify({ createdAt, name, phone, equipment, problem: problem ?? "" }) + "\n",
        "utf8"
      );
    }

    return NextResponse.json({ ok: true, autoSent });
  } catch (error) {
    console.error("Lead delivery failed:", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку. Пожалуйста, позвоните или напишите в мессенджер." },
      { status: 502 }
    );
  }
}
