import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Серверное хранилище отзывов.
 *
 * - data/reviews.json — опубликованные настоящие отзывы;
 * - data/pending-reviews.json — отзывы с публичной формы сайта, которые ещё
 *   не проверены мастером и не видны посетителям.
 *
 * Файлы лежат на сервере рядом с заявками: их нужно включать в резервные копии.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const REVIEWS_FILE = path.join(DATA_DIR, "reviews.json");
const PENDING_REVIEWS_FILE = path.join(DATA_DIR, "pending-reviews.json");

const ACCENTS = [
  "bg-[#E8EEF8] text-[#2B4A78] dark:bg-[#2B4A78]/35 dark:text-[#BCD0F0]",
  "bg-[#FDEEE5] text-[#A54E23] dark:bg-[#A54E23]/35 dark:text-[#F5C6A8]",
  "bg-[#E6F2EE] text-[#266656] dark:bg-[#266656]/35 dark:text-[#A9DCCB]",
  "bg-[#F0EBF8] text-[#5A4382] dark:bg-[#5A4382]/40 dark:text-[#CDBCEC]",
  "bg-[#FBECEF] text-[#9A3B52] dark:bg-[#9A3B52]/35 dark:text-[#F0B9C6]",
  "bg-[#EAF1F8] text-[#335D87] dark:bg-[#335D87]/35 dark:text-[#B4CFEA]",
] as const;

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

export interface PendingReview {
  id: string;
  name: string;
  district: string;
  rating: number;
  text: string;
  /** Телефон необязательный: нужен только мастеру для уточнения, не публикуется. */
  phone?: string;
  createdAt: string;
}

async function readArray<T>(file: string): Promise<T[]> {
  try {
    const parsed: unknown = JSON.parse(await readFile(file, "utf8"));
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

async function writeArray(file: string, items: unknown[]) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(items, null, 2), "utf8");
}

export function readReviews(): Promise<StoredReview[]> {
  return readArray<StoredReview>(REVIEWS_FILE);
}

export function writeReviews(reviews: StoredReview[]): Promise<void> {
  return writeArray(REVIEWS_FILE, reviews);
}

export function readPendingReviews(): Promise<PendingReview[]> {
  return readArray<PendingReview>(PENDING_REVIEWS_FILE);
}

export function writePendingReviews(reviews: PendingReview[]): Promise<void> {
  return writeArray(PENDING_REVIEWS_FILE, reviews);
}

export function makeInitials(name: string): string {
  const letters = name
    .replace(/[^\p{L}\s-]/gu, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "?";
}

export function accentForIndex(index: number): string {
  return ACCENTS[index % ACCENTS.length];
}

/** «2026-12-20T10:15:00.000Z» -> «20 декабря 2026» в московском времени. */
export function formatRussianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date
    .toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Moscow",
    })
    .replace(/\s*г\.?$/, "");
}

export function pendingToStoredReview(
  pending: PendingReview,
  approvedCount: number
): StoredReview {
  return {
    id: pending.id,
    name: pending.name,
    initials: makeInitials(pending.name),
    district: pending.district || "Ставрополь",
    date: formatRussianDate(pending.createdAt),
    rating: pending.rating,
    text: pending.text,
    accent: accentForIndex(approvedCount),
  };
}
