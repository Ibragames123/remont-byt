import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_DIR = path.join(process.cwd(), "data");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");

const ACCENTS = [
  "bg-[#E8EEF8] text-[#2B4A78] dark:bg-[#2B4A78]/35 dark:text-[#BCD0F0]",
  "bg-[#FDEEE5] text-[#A54E23] dark:bg-[#A54E23]/35 dark:text-[#F5C6A8]",
  "bg-[#E6F2EE] text-[#266656] dark:bg-[#266656]/35 dark:text-[#A9DCCB]",
  "bg-[#F0EBF8] text-[#5A4382] dark:bg-[#5A4382]/40 dark:text-[#CDBCEC]",
  "bg-[#FBECEF] text-[#9A3B52] dark:bg-[#9A3B52]/35 dark:text-[#F0B9C6]",
  "bg-[#EAF1F8] text-[#335D87] dark:bg-[#335D87]/35 dark:text-[#B4CFEA]",
];

const reviewSchema = z.object({
  name: z.string().trim().min(2).max(60),
  district: z.string().trim().min(2).max(80),
  date: z.string().trim().min(4).max(40),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10).max(1000),
});

export interface StoredReview {
  id: string;
  name: string;
  initials: string;
  district: string;
  date: string;
  rating: number;
  text: string;
  accent: string;
}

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

async function readReviews(): Promise<StoredReview[]> {
  try {
    const parsed = JSON.parse(await readFile(REVIEWS_FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as StoredReview[]) : [];
  } catch {
    return [];
  }
}

async function writeReviews(reviews: StoredReview[]) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(REVIEWS_FILE, JSON.stringify(reviews, null, 2), "utf8");
}

function makeInitials(name: string): string {
  const letters = name
    .replace(/[^\p{L}\s-]/gu, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "?";
}

export async function GET(request: Request) {
  const denied = authGuard(request);
  if (denied) return denied;
  return NextResponse.json({ reviews: await readReviews() });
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

  const parsed = reviewSchema.safeParse(body);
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
    accent: ACCENTS[reviews.length % ACCENTS.length],
  };

  const next = [review, ...reviews];
  await writeReviews(next);
  return NextResponse.json({ reviews: next }, { status: 201 });
}

export async function DELETE(request: Request) {
  const denied = authGuard(request);
  if (denied) return denied;

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Не указан id отзыва" }, { status: 400 });
  }

  const reviews = await readReviews();
  const next = reviews.filter((review) => review.id !== id);
  await writeReviews(next);
  return NextResponse.json({ reviews: next });
}
