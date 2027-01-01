"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, type JSAnimation } from "animejs";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Появление блока при прокрутке на Anime.js:
 * fade + подъём, срабатывает один раз через IntersectionObserver.
 * При reduced-motion и без JS контент остаётся просто видимым.
 */
export function Reveal({ children, className, delay = 0, y = 22 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const animationRef = useRef<JSAnimation | null>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // На маленьких экранах анимации появления при скролле дают рывки и «пустые» блоки:
    // мобильные браузеры ставят rAF на паузу во время прокрутки. Показываем сразу.
    if (window.matchMedia("(max-width: 767px)").matches) return;

    setArmed(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          animationRef.current = animate(el, {
            opacity: [0, 1],
            translateY: [y, 0],
            duration: 750,
            delay: delay * 1000,
            ease: "outExpo",
          });
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      animationRef.current?.revert();
    };
  }, [delay, y]);

  return (
    <div
      ref={ref}
      className={className}
      style={
        armed
          ? { opacity: 0, transform: `translateY(${y}px)` }
          : undefined
      }
    >
      {children}
    </div>
  );
}
