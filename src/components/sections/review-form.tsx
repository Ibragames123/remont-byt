"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, PenLine, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackMetrikaGoal } from "@/components/yandex-metrika";

const DISTRICT_OPTIONS = [
  "",
  "Ленинский район",
  "Октябрьский район",
  "Промышленный район",
  "Ставрополь",
  "Михайловск",
] as const;

export function ReviewForm() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");

  const mountedAtRef = useRef<number | null>(null);
  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!consent) {
      setError("Подтвердите согласие на публикацию отзыва");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          district,
          phone,
          rating,
          text,
          consent,
          website,
          elapsedMs:
            mountedAtRef.current === null
              ? null
              : Date.now() - mountedAtRef.current,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error ?? "Не удалось отправить отзыв");
      }
      trackMetrikaGoal("review_submit");
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось отправить отзыв. Позвоните мастеру напрямую."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mx-auto mt-8 max-w-2xl rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center shadow-card sm:p-8" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-300" />
        <p className="mt-3 text-lg font-extrabold text-foreground">Спасибо за отзыв!</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Он появится на сайте после проверки мастером — обычно это занимает немного
          времени. Так отзывы остаются честными и без спама.
        </p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 text-center sm:mt-10">
        <Button type="button" variant="outline" size="lg" onClick={() => setOpen(true)}>
          <PenLine className="h-5 w-5 text-brand" />
          Оставить отзыв
        </Button>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          Напишите своими словами — отзыв появится на сайте после короткой проверки.
        </p>
      </div>
    );
  }

  const activeRating = hoveredRating || rating;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-8 max-w-2xl rounded-3xl border border-border bg-card p-5 shadow-card sm:mt-10 sm:p-8"
    >
      <h3 className="text-xl font-extrabold text-foreground">Оставить отзыв о ремонте</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Вы сами заполняете форму — мастер только проверит отзыв перед публикацией.
        Телефон не публикуется и нужен лишь на случай уточнения.
      </p>

      <div className="mt-6">
        <Label>Ваша оценка</Label>
        <div
          className="mt-2 flex gap-1"
          role="radiogroup"
          aria-label="Оценка от 1 до 5"
          onMouseLeave={() => setHoveredRating(0)}
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} из 5`}
              className="rounded-lg p-1 text-amber-500 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoveredRating(value)}
              onFocus={() => setHoveredRating(value)}
              onBlur={() => setHoveredRating(0)}
            >
              <Star
                className={`h-8 w-8 ${value <= activeRating ? "fill-current" : "opacity-35"}`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="public-review-name">Имя для публикации</Label>
          <Input
            id="public-review-name"
            className="mt-2"
            autoComplete="name"
            placeholder="Например, Анна К."
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="public-review-district">Район / город</Label>
          <select
            id="public-review-district"
            className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-4 text-base text-foreground shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          >
            <option value="">Не указывать</option>
            {DISTRICT_OPTIONS.slice(1).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <Label htmlFor="public-review-text">Текст отзыва</Label>
        <Textarea
          id="public-review-text"
          className="mt-2 min-h-32"
          placeholder="Что ремонтировали, как быстро приехал мастер, всё ли работает?"
          value={text}
          onChange={(event) => setText(event.target.value)}
          required
        />
      </div>

      <div className="mt-4">
        <Label htmlFor="public-review-phone">Телефон — необязательно</Label>
        <Input
          id="public-review-phone"
          className="mt-2"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="+7 (___) ___-__-__"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          Не публикуется. Укажите только, если хотите, чтобы мастер мог уточнить детали.
        </p>
      </div>

      {/* Скрытое поле от автоматических отправок */}
      <div className="hidden" aria-hidden="true">
        <label>
          Не заполнять
          <input
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </label>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
        <input
          type="checkbox"
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#EE743C]"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          required
        />
        <span>
          Согласен(на) на публикацию моего отзыва на этом сайте с указанным именем.
          Телефон на сайте не публикуется.
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button type="submit" className="flex-1" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Отправить на проверку
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          disabled={submitting}
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
