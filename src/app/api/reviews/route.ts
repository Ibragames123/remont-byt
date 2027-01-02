import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  readPendingReviews,
  writePendingReviews,
  type PendingReview,
} from "@/lib/reviews-store";
import { digitsOnly } from "@/lib/phone";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Публичная отправка отзыва с сайта.
 *
 * Отзыв НЕ публикуется сразу: он попадает в data/pending-reviews.json,
 * мастер видит его в /admin/reviews и публикует или отклоняет.
 * Так клиент пишет сам, но спам и чужие тексты на сайте не появляются.
 */

const reviewSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя").max(60),
  district: z.string().trim().max(80).optional().default(""),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10, "Отзыв слишком короткий").max(1000),
  phone: z
    .string()
    .trim()
    .max(24)
    .optional()
    .transform((value) => {
      if (!value) return undefined;
      const digits = digitsOnly(value);
      return digits.length >= 10 && digits.length <= 15 ? value : undefined;
    }),
  consent: z.literal(true),
});

/** Лимит в памяти одного процесса: 5 отзывов в час с IP и 3 в час с одного телефона. */
const reviewHits = new Map<string, number[]>();

function hitLimit(key: string, maxPerWindow: number): boolean {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const recent = (reviewHits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  reviewHits.set(key, recent);

  if (reviewHits.size > 5000) reviewHits.clear();
  return recent.length > maxPerWindow;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function notifyMaster(review: PendingReview) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const plainText = [
    "Новый отзыв на сайте — нужна проверка",
    `Имя: ${review.name}`,
    `Оценка: ${review.rating} из 5`,
    review.phone ? `Телефон: ${review.phone}` : "Телефон не указан",
    `Текст: ${review.text.slice(0, 500)}`,
    "Опубликовать или отклонить: https://remont126.ru/admin/reviews",
  ].join("\n");

  const htmlText = [
    "<b>Новый отзыв на сайте — нужна проверка</b>",
    `Имя: ${escapeHtml(review.name)}`,
    `Оценка: ${review.rating} из 5`,
    review.phone
      ? `Телефон: ${escapeHtml(review.phone)}`
      : "Телефон не указан",
    `Текст: ${escapeHtml(review.text.slice(0, 500))}`,
    "Опубликовать или отклонить: https://remont126.ru/admin/reviews",
  ].join("\n");

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: htmlText, parse_mode: "HTML" }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!response.ok) throw new Error(`Telegram responded with ${response.status}`);
  } catch (firstError) {
    console.warn("Review Telegram HTML delivery failed, retrying plain text:", firstError);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: plainText }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
    } catch (secondError) {
      // Уведомление — не критично: отзыв уже сохранён и ждёт в админке.
      console.warn("Review Telegram notification failed:", secondError);
    }
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_384) {
    return NextResponse.json({ error: "Слишком большой отзыв" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const raw = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  // Скрытое поле-ловушка и слишком быстрая отправка: делаем вид, что всё принято.
  const elapsedMs = typeof raw.elapsedMs === "number" ? raw.elapsedMs : null;
  if (raw.website || (elapsedMs !== null && elapsedMs >= 0 && elapsedMs < 2000)) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const parsed = reviewSubmissionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Проверьте форму",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  const phoneDigits = parsed.data.phone ? digitsOnly(parsed.data.phone) : "";
  if (
    hitLimit(`ip:${ip}`, 5) ||
    (phoneDigits && hitLimit(`phone:${phoneDigits}`, 3))
  ) {
    return NextResponse.json(
      { error: "Вы уже отправили несколько отзывов. Попробуйте позже." },
      { status: 429 }
    );
  }

  const pending = await readPendingReviews();
  if (pending.length >= 200) {
    console.warn("Pending reviews limit reached; submission rejected");
    return NextResponse.json(
      { error: "Сейчас не удаётся принять отзыв. Позвоните мастеру напрямую." },
      { status: 503 }
    );
  }

  const review: PendingReview = {
    id: randomUUID(),
    name: parsed.data.name,
    district: parsed.data.district || "Ставрополь",
    rating: parsed.data.rating,
    text: parsed.data.text,
    phone: parsed.data.phone,
    createdAt: new Date().toISOString(),
  };

  await writePendingReviews([review, ...pending]);
  await notifyMaster(review);

  return NextResponse.json(
    { ok: true, message: "Спасибо! Отзыв появится на сайте после проверки." },
    { status: 201 }
  );
}
