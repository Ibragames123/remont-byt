import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import {
  accentForIndex,
  makeInitials,
  pendingToStoredReview,
  readPendingReviews,
  readReviews,
  writePendingReviews,
  writeReviews,
  type StoredReview,
} from "@/lib/reviews-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const manualReviewSchema = z.object({
  name: z.string().trim().min(2).max(60),
  district: z.string().trim().min(2).max(80),
  date: z.string().trim().min(4).max(40),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10).max(1000),
});

const approveSchema = z.object({
  id: z.string().min(1),
});

export type { StoredReview };
export type { PendingReview } from "@/lib/reviews-store";

function isAuthorized(request: Request): boolean {
  const expected = process.env.ADMIN_REVIEW_TOKEN;
  if (!expected) return false;
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const provided = Buffer.from(token);
  const valid = Buffer.from(expected);
  return provided.length === valid.length && timingSafeEqual(provided, valid);
}

function authGuard(request: Request): NextResponse | null {
  if (!process.env.ADMIN_REVIEW_TOKEN) {
    return NextResponse.json({ error: "Админка не настроена на сервере" }, { status: 404 });
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Неверный токен" }, { status: 401 });
  }
  return null;
}

async function stateResponse(status = 200) {
  const [reviews, pendingReviews] = await Promise.all([
    readReviews(),
    readPendingReviews(),
  ]);
  return NextResponse.json({ reviews, pendingReviews }, { status });
}

export async function GET(request: Request) {
  const denied = authGuard(request);
  if (denied) return denied;
  return stateResponse();
}

export async function POST(request: Request) {
  const denied = authGuard(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const parsed = manualReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Проверьте поля формы", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const reviews = await readReviews();
  const review: StoredReview = {
    id: `${Date.now()}`,
    name: parsed.data.name,
    initials: makeInitials(parsed.data.name),
    district: parsed.data.district,
    date: parsed.data.date,
    rating: parsed.data.rating,
    text: parsed.data.text,
    accent: accentForIndex(reviews.length),
  };

  await writeReviews([review, ...reviews]);
  return stateResponse(201);
}

/** Публикация отзыва, который клиент оставил сам через форму на сайте. */
export async function PATCH(request: Request) {
  const denied = authGuard(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const parsed = approveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Не указан отзыв" }, { status: 400 });
  }

  const pendingReviews = await readPendingReviews();
  const pending = pendingReviews.find((review) => review.id === parsed.data.id);
  if (!pending) {
    return NextResponse.json({ error: "Отзыв уже обработан или не найден" }, { status: 404 });
  }

  const reviews = await readReviews();
  const stored = pendingToStoredReview(pending, reviews.length);

  await writeReviews([stored, ...reviews]);
  await writePendingReviews(
    pendingReviews.filter((review) => review.id !== pending.id)
  );
  return stateResponse();
}

export async function DELETE(request: Request) {
  const denied = authGuard(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Не указан id отзыва" }, { status: 400 });
  }

  if (url.searchParams.get("pending") === "1") {
    const pendingReviews = await readPendingReviews();
    await writePendingReviews(
      pendingReviews.filter((review) => review.id !== id)
    );
    return stateResponse();
  }

  const reviews = await readReviews();
  await writeReviews(reviews.filter((review) => review.id !== id));
  return stateResponse();
}
