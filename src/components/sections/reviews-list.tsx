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
}: {
  review: ReviewItem;
  className?: string;
}) {
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lift ${className}`}
    >
      <div
        role="img"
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

const CARD_CLASS = "w-[85vw] max-w-[340px] shrink-0 sm:w-[340px]";

/**
 * Список отзывов в двух режимах:
 * - по умолчанию горизонтальная лента во всю ширину экрана с автопрокруткой
 *   (не тянет страницу вниз);
 * - «Раскрыть все отзывы» — обычная сетка, «Свернуть» возвращает ленту.
 *
 * Лента двигается transform'ом по продублированному набору отзывов: дойдя до
 * второй копии, смещение бесшовно сбрасывается в начало. Автопрокрутка встаёт
 * на паузу при наведении курсора (и сразу продолжается, когда курсор убрали)
 * и при перетаскивании. Ленту можно тянуть мышью или
 * пальцем вбок; вертикальная прокрутка страницы при этом не ломается.
 */
export function ReviewsList({ reviews }: { reviews: ReviewItem[] }) {
  const [expanded, setExpanded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const hoverRef = useRef(false);
  const dragRef = useRef<{ id: number; startX: number; startOffset: number } | null>(
    null
  );
  const resumeAtRef = useRef(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const listener = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }, []);

  function applyTransform() {
    const track = trackRef.current;
    const loop = groupRef.current?.offsetWidth ?? 0;
    if (loop > 0) {
      offsetRef.current = ((offsetRef.current % loop) + loop) % loop;
    }
    if (track) {
      track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
    }
  }

  useEffect(() => {
    if (expanded) return;
    applyTransform();

    let rafId = 0;
    let lastTime = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      const paused =
        hoverRef.current ||
        dragRef.current !== null ||
        Date.now() < resumeAtRef.current;

      if (!reducedMotion && !paused && !document.hidden) {
        // ~55 px/s: карточка проходит за 6–7 секунд, движение заметно, но не дёргает
        offsetRef.current += dt * 0.055;
        applyTransform();
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => cancelAnimationFrame(rafId);
    // applyTransform читает только рефы и не зависит от пропсов, кроме длины списка
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, reducedMotion, reviews.length]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startOffset: offsetRef.current,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    offsetRef.current = drag.startOffset + (drag.startX - event.clientX);
    applyTransform();
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id !== event.pointerId) return;
    dragRef.current = null;
    resumeAtRef.current = Date.now() + 1500;
  }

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
          role="region"
          aria-label="Отзывы клиентов. Горизонтальная лента: движется сама, останавливается под курсором, можно тянуть вручную"
          className="relative ml-[calc(50%_-_50vw)] mt-10 w-screen max-w-[100vw] cursor-grab select-none overflow-hidden px-5 pb-2 active:cursor-grabbing sm:mt-12 [touch-action:pan-y]"
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch") hoverRef.current = true;
          }}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") hoverRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={(event) => {
            // Горизонтальный жест тачпада листает ленту; вертикаль остаётся странице
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
              offsetRef.current += event.deltaX;
              applyTransform();
              resumeAtRef.current = Date.now() + 1500;
            }
          }}
        >
          <div ref={trackRef} className="flex w-max will-change-transform">
            <div ref={groupRef} className="flex shrink-0 gap-4 pr-4 lg:gap-5 lg:pr-5">
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id ?? `${review.name}-${review.date}`}
                  review={review}
                  className={CARD_CLASS}
                />
              ))}
            </div>
            <div aria-hidden="true" className="flex shrink-0 gap-4 pr-4 lg:gap-5 lg:pr-5">
              {reviews.map((review) => (
                <ReviewCard
                  key={`dup-${review.id ?? `${review.name}-${review.date}`}`}
                  review={review}
                  className={CARD_CLASS}
                />
              ))}
            </div>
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
