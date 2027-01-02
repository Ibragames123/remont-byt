import { readFile } from "node:fs/promises";
import path from "node:path";
import { Star } from "lucide-react";
import { REVIEWS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

type ReviewItem = {
  id?: string;
  name: string;
  initials: string;
  district: string;
  date: string;
  rating: number;
  text: string;
  accent: string;
};

/**
 * Настоящие отзывы, добавленные мастером через /admin/reviews, живут на сервере
 * в data/reviews.json и показываются перед демонстрационными из кода.
 * Так новые отзывы появляются на сайте без правок кода и деплоя.
 */
async function loadCustomReviews(): Promise<ReviewItem[]> {
  try {
    const parsed: unknown = JSON.parse(
      await readFile(path.join(process.cwd(), "data", "reviews.json"), "utf8")
    );
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const review = item as Record<string, unknown>;
      if (
        typeof review.name !== "string" ||
        typeof review.text !== "string" ||
        typeof review.district !== "string" ||
        typeof review.date !== "string"
      ) {
        return [];
      }
      return [
        {
          id: typeof review.id === "string" ? review.id : undefined,
          name: review.name,
          initials: typeof review.initials === "string" ? review.initials : "—",
          district: review.district,
          date: review.date,
          rating:
            typeof review.rating === "number"
              ? Math.min(5, Math.max(1, review.rating))
              : 5,
          text: review.text,
          accent:
            typeof review.accent === "string"
              ? review.accent
              : REVIEWS[0].accent,
        },
      ];
    });
  } catch {
    return [];
  }
}

export async function Reviews() {
  const customReviews = await loadCustomReviews();
  const reviews: ReviewItem[] = [...customReviews, ...REVIEWS];
  const averageRating =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <section id="otzyvy" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-40 h-[340px] w-[340px] rounded-full bg-amber-400/10 blur-[52px] sm:blur-[110px]"
      />
      <div className="container relative">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-xs font-extrabold uppercase tracking-[0.16em] text-transparent dark:from-cyan-300 dark:to-violet-300 sm:text-[13px]">
                Отзывы клиентов
              </p>
              <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-foreground sm:text-4xl lg:text-[42px]">
                Что говорят после ремонта
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                После каждого ремонта выдаю квитанцию с гарантией — если что-то пойдёт
                не так, клиент всегда может вернуться.
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl border border-border bg-card px-4 py-3 shadow-card sm:self-auto">
              <div className="flex gap-0.5 text-amber-500" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <span className="text-sm font-extrabold text-foreground">{averageRating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">из 5</span>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {reviews.map((review, index) => (
            <Reveal key={review.id ?? review.name + review.date} delay={index * 0.05}>
              <article className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lift">
                <div
                  className="flex items-center gap-0.5 text-amber-500"
                  aria-label={`Оценка ${review.rating} из 5`}
                >
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-[14px] leading-[1.7] text-foreground/80 sm:text-[15px]">
                  «{review.text}»
                </p>
                <div className="mt-5 flex items-center gap-3 border-t border-border/70 pt-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${review.accent}`}
                    aria-hidden="true"
                  >
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-foreground">{review.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {review.district} · {review.date}
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
