"use client";

import { useState, type FormEvent } from "react";
import { Check, Loader2, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PendingReview, StoredReview } from "@/lib/reviews-store";

function formatPendingDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateInput(value: string): string {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date
    .toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
    .replace(/\s*г\.?$/, "");
}

export function ReviewsAdmin() {
  const [token, setToken] = useState("");
  const [reviews, setReviews] = useState<StoredReview[] | null>(null);
  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [district, setDistrict] = useState("Ленинский район");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  async function request(path: string, init: RequestInit = {}) {
    const response = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error ?? "Ошибка запроса");
    }
    return data;
  }

  function applyState(data: {
    reviews?: StoredReview[];
    pendingReviews?: PendingReview[];
  }) {
    if (Array.isArray(data.reviews)) setReviews(data.reviews);
    if (Array.isArray(data.pendingReviews)) setPendingReviews(data.pendingReviews);
  }

  async function load(event?: FormEvent) {
    event?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await request("/api/admin/reviews");
      setReviews(data.reviews ?? []);
      setPendingReviews(data.pendingReviews ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
      setReviews(null);
    } finally {
      setLoading(false);
    }
  }

  async function addReview(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const data = await request("/api/admin/reviews", {
        method: "POST",
        body: JSON.stringify({
          name,
          district,
          date: formatDateInput(date),
          rating,
          text,
        }),
      });
      applyState(data);
      setName("");
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить отзыв");
    } finally {
      setSaving(false);
    }
  }

  async function approvePendingReview(id: string) {
    setError(null);
    try {
      const data = await request("/api/admin/reviews", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      applyState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось опубликовать отзыв");
    }
  }

  async function rejectPendingReview(id: string) {
    if (!window.confirm("Отклонить этот отзыв? Клиент его больше не увидит.")) return;
    setError(null);
    try {
      const data = await request(
        `/api/admin/reviews?id=${encodeURIComponent(id)}&pending=1`,
        { method: "DELETE" }
      );
      applyState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось отклонить отзыв");
    }
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Удалить этот отзыв с сайта?")) return;
    setError(null);
    try {
      const data = await request(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      applyState(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить отзыв");
    }
  }

  if (reviews === null) {
    return (
      <div className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
        <h1 className="text-xl font-extrabold text-foreground">Отзывы — вход</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Введите токен из переменной <code>ADMIN_REVIEW_TOKEN</code> в файле{" "}
          <code>.env.local</code> на сервере.
        </p>
        <form onSubmit={load} className="mt-5">
          <Label htmlFor="admin-token">Токен администратора</Label>
          <Input
            id="admin-token"
            type="password"
            autoComplete="off"
            className="mt-2"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            required
          />
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <Button type="submit" className="mt-4 w-full" disabled={loading || !token}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Войти
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
        Настоящие отзывы на сайте
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Сначала проверяйте новые отзывы, которые клиенты сами оставили через форму
        на сайте. Здесь же можно вручную добавить текст с Яндекс Карт или присланный
        клиентом: после публикации отзыв сразу виден в блоке «Отзывы», ничего
        пересобирать и деплоить не нужно.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <h2 className="mt-10 text-lg font-extrabold text-foreground">
        Новые отзывы с сайта ({pendingReviews.length})
      </h2>
      {pendingReviews.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
          Пока никто не оставил отзыв через форму на сайте.
        </p>
      ) : (
        <div className="mt-4 grid gap-4">
          {pendingReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-amber-500/30 bg-card p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div role="img" className="flex gap-0.5 text-amber-500" aria-label={`Оценка ${review.rating} из 5`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-foreground">{review.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {review.district} · {formatPendingDate(review.createdAt)}
                  </p>
                  {review.phone && (
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      Телефон (не публикуется): {review.phone}
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">«{review.text}»</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => approvePendingReview(review.id)}>
                  <Check className="h-4 w-4" />
                  Опубликовать
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => rejectPendingReview(review.id)}
                >
                  <X className="h-4 w-4 text-red-500" />
                  Отклонить
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <h2 className="mt-12 text-lg font-extrabold text-foreground">
        Добавить вручную — например, скопировать с Яндекс Карт
      </h2>

      <form
        onSubmit={addReview}
        className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-card"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="review-name">Имя (как показывать)</Label>
            <Input
              id="review-name"
              className="mt-2"
              placeholder="Например, Анна К."
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="review-district">Район / город</Label>
            <Input
              id="review-district"
              className="mt-2"
              placeholder="Ленинский район"
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="review-date">Дата</Label>
            <Input
              id="review-date"
              type="date"
              className="mt-2"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="review-rating">Оценка</Label>
            <select
              id="review-rating"
              className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-4 text-base text-foreground shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              value={rating}
              onChange={(event) => setRating(Number(event.target.value))}
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} из 5
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="review-text">Текст отзыва</Label>
          <Textarea
            id="review-text"
            className="mt-2 min-h-28"
            placeholder="Вставьте текст отзыва..."
            value={text}
            onChange={(event) => setText(event.target.value)}
            required
          />
        </div>

        <Button type="submit" className="mt-5 w-full sm:w-auto" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Добавить на сайт
        </Button>
      </form>

      <h2 className="mt-10 text-lg font-extrabold text-foreground">
        Добавленные вручную ({reviews.length})
      </h2>
      {reviews.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
          Пока пусто — на сайте видны только демонстрационные отзывы из кода.
        </p>
      ) : (
        <div className="mt-4 grid gap-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div role="img" className="flex gap-0.5 text-amber-500" aria-label={`Оценка ${review.rating} из 5`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-foreground">{review.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {review.district} · {review.date}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => deleteReview(review.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                  Удалить
                </Button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foreground/80">«{review.text}»</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
