"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";

export type ReviewItem = {
  id?: string;
  name: string;
  initials: string;
  district: string;
  date: string;
  rating: number;
  text: string;
  accent: string;
};

function ReviewCard({
  review,
  className = "",
  ariaHidden = false,
  loopPoint = false,
}: {
  review: ReviewItem;
  className?: string;
  ariaHidden?: boolean;
  loopPoint?: boolean;
}) {
  return (
    <article
      aria-hidden={ariaHidden || undefined}
      data-loop-point={loopPoint || undefined}
      className={`flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lift ${className}`}
    >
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
  );
}

/**
 * Список отзывов в двух режимах:
 * - по умолчанию горизонтальная лента во всю ширину экрана с автопрокруткой
 *   (не тянет страницу вниз);
 * - «Раскрыть все отзывы» — обычная сетка, «Свернуть» возвращает ленту.
 *
 * Автопрокрутка — программная прокрутка контейнера с дублированием набора:
 * когда прокрутка доходит до второй копии, контейнер бесшовно прыгает в начало.
 * Наведение, касание, фокус и ручная прокрутка ставят автопрокрутку на паузу.
 */
export function ReviewsList({ reviews }: { reviews: ReviewItem[] }) {
  const [expanded, setExpanded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeAtRef = useRef(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const listener = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    if (expanded || reducedMotion || reviews.length < 2) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(viewport);

    let rafId = 0;
    let lastTime = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      if (
        visible &&
        !document.hidden &&
        !pausedRef.current &&
        Date.now() >= resumeAtRef.current
      ) {
        viewport.scrollLeft += dt * 0.035;
        const marker = viewport.querySelector<HTMLElement>("[data-loop-point='true']");
        const loopPoint = marker?.offsetLeft ?? 0;
        if (loopPoint > 0 && viewport.scrollLeft >= loopPoint) {
          viewport.scrollLeft -= loopPoint;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [expanded, reducedMotion, reviews.length]);

  const pauseAutoScroll = () => {
    pausedRef.current = true;
  };
  const resumeAutoScroll = (delayMs = 2500) => {
    pausedRef.current = false;
    resumeAtRef.current = Date.now() + delayMs;
  };

  return (
    <>
      {expanded ? (
        <div className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {reviews.map((review, index) => (
            <Reveal key={review.id ?? `${review.name}-${review.date}`} delay={index * 0.05}>
              <ReviewCard review={review} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div
          ref={viewportRef}
          role="region"
          aria-label="Отзывы клиентов. Горизонтальная лента, можно прокручивать вручную"
          tabIndex={0}
          className="relative ml-[calc(50%_-_50vw)] mt-10 w-screen max-w-[100vw] overflow-x-auto overflow-y-hidden px-5 pb-2 [scrollbar-width:none] [touch-action:pan-x_pan-y] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:mt-12 [&::-webkit-scrollbar]:hidden"
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch") pauseAutoScroll();
          }}
          onPointerLeave={(event) => {
            // Курсор убрали с ленты — автопрокрутка почти сразу продолжается
            if (event.pointerType !== "touch") resumeAutoScroll(300);
          }}
          onPointerDown={pauseAutoScroll}
          onPointerUp={() => resumeAutoScroll(1500)}
          onPointerCancel={() => resumeAutoScroll(1500)}
          onFocus={pauseAutoScroll}
          onBlur={() => resumeAutoScroll(800)}
          onWheel={() => {
            resumeAtRef.current = Date.now() + 2000;
          }}
        >
          <div className="flex w-max gap-4 pr-5 lg:gap-5">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id ?? `${review.name}-${review.date}`}
                review={review}
                className="w-[85vw] max-w-[340px] shrink-0 sm:w-[340px]"
              />
            ))}
            {reviews.map((review, index) => (
              <ReviewCard
                key={`dup-${review.id ?? `${review.name}-${review.date}`}`}
                review={review}
                ariaHidden
                loopPoint={index === 0}
                className="w-[85vw] max-w-[340px] shrink-0 sm:w-[340px]"
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? (
            <>
              <ChevronUp className="h-5 w-5 text-brand" />
              Свернуть
            </>
          ) : (
            <>
              <ChevronDown className="h-5 w-5 text-brand" />
              Раскрыть все отзывы
            </>
          )}
        </Button>
      </div>
    </>
  );
}
