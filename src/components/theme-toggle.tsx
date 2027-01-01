"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { animate } from "animejs";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(true);
  const iconRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");

    root.classList.add("theming");
    root.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // localStorage может быть недоступен (приватный режим) — тема просто не запомнится
    }
    window.setTimeout(() => root.classList.remove("theming"), 400);
    setDark(next);

    // Лёгкая мик-анимация иконки на Anime.js
    const icon = iconRef.current;
    if (icon && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animate(icon, {
        scale: [1, 0.75, 1],
        rotate: [0, next ? 180 : -180],
        duration: 550,
        ease: "outBack",
      });
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm transition-colors hover:border-brand/40 hover:text-brand",
        className
      )}
      aria-label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
      aria-pressed={dark}
      title={dark ? "Светлая тема" : "Тёмная тема"}
    >
      <span ref={iconRef} className="flex items-center justify-center">
        {dark ? (
          <Sun className="h-[18px] w-[18px]" strokeWidth={2.2} />
        ) : (
          <Moon className="h-[18px] w-[18px]" strokeWidth={2.2} />
        )}
      </span>
    </button>
  );
}
