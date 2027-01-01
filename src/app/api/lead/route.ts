import { NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { leadSchema } from "@/lib/schema";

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
    const delivered =
      (await sendTelegram(htmlText)) ||
      (await sendEmail(plainText, `Заявка на ремонт: ${equipment} — ${name}`));

    if (!delivered) {
      // Локальный режим: заявка сохраняется на сервере, пока не настроен Telegram/email
      const dir = path.join(process.cwd(), "data");
      await mkdir(dir, { recursive: true });
      await appendFile(
        path.join(dir, "leads.jsonl"),
        JSON.stringify({ createdAt, name, phone, equipment, problem: problem ?? "" }) + "\n",
        "utf8"
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Lead delivery failed:", error);
    return NextResponse.json(
      { error: "Не удалось отправить заявку. Пожалуйста, позвоните или напишите в мессенджер." },
      { status: 502 }
    );
  }
}
