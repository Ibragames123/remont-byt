"use client";

import { useEffect, useRef, useState } from "react";
import { Flame, Flower2, Snowflake, Star, X, type LucideIcon } from "lucide-react";

type Variant = "default" | "winter" | "defender" | "march8" | "victory";
type Holiday = Exclude<Variant, "default">;

const GREETINGS: Record<
  Holiday,
  { title: string; text: string; Icon: LucideIcon; iconClass: string }
> = {
  winter: {
    title: "С Новым годом и Рождеством!",
    text: "Выезд и диагностика по Ставрополю и Михайловску — бесплатно",
    Icon: Snowflake,
    iconClass: "text-sky-500 dark:text-sky-300",
  },
  defender: {
    title: "С Днём защитника Отечества!",
    text: "23 февраля мастер на связи — выезд и диагностика бесплатно",
    Icon: Star,
    iconClass: "text-amber-500",
  },
  march8: {
    title: "С Международным женским днём!",
    text: "8 марта — выезд и диагностика бесплатно",
    Icon: Flower2,
    iconClass: "text-pink-500",
  },
  victory: {
    title: "С Днём Победы!",
    text: "9 мая — помним и гордимся. Выезд и диагностика бесплатно",
    Icon: Flame,
    iconClass: "text-red-500",
  },
};

/**
 * Какой дизайн сейчас активен:
 * - ?design=winter|defender|march8|victory|default — ручной просмотр любого варианта (для теста);
 * - иначе по календарю: зима — 1 декабря … 31 января, 23 февраля, 8 марта, 9 мая;
 *   весна / лето / осень — обычный (базовый) дизайн.
 */
function resolveVariant(): Variant {
  const param = new URLSearchParams(window.location.search).get("design");
  if (
    param === "winter" ||
    param === "defender" ||
    param === "march8" ||
    param === "victory" ||
    param === "default"
  ) {
    return param;
  }

  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  if (month === 12 || month === 1) return "winter"; // 1 декабря — 31 января
  if (month === 2 && day === 23) return "defender";
  if (month === 3 && day === 8) return "march8";
  if (month === 5 && day === 9) return "victory";
  return "default";
}

interface Particle {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  angle: number;
  va: number;
  color: string;
  swayPhase: number;
}

const CONFIG: Record<
  Holiday,
  {
    count: number;
    colors: string[];
    minSize: number;
    maxSize: number;
    minSpeed: number;
    maxSpeed: number;
    shape: "circle" | "rect" | "petal";
  }
> = {
  winter: {
    count: 110,
    colors: ["rgba(255,255,255,0.95)", "rgba(186,230,253,0.85)", "rgba(125,211,252,0.7)"],
    minSize: 1,
    maxSize: 3.2,
    minSpeed: 0.35,
    maxSpeed: 1.15,
    shape: "circle",
  },
  defender: {
    count: 55,
    colors: ["#D9A62B", "#8A9160", "#EDE6D6", "#A63A2A"],
    minSize: 3,
    maxSize: 7,
    minSpeed: 0.35,
    maxSpeed: 0.9,
    shape: "rect",
  },
  march8: {
    count: 45,
    colors: ["#F9A8D4", "#F472B6", "#FBCFE8", "#F6C6DA"],
    minSize: 3,
    maxSize: 6.5,
    minSpeed: 0.3,
    maxSpeed: 0.85,
    shape: "petal",
  },
  victory: {
    count: 70,
    colors: ["#E3B341", "#C8402A", "#F3EFE6", "#4C7A57"],
    minSize: 3,
    maxSize: 7,
    minSpeed: 0.4,
    maxSpeed: 1,
    shape: "rect",
  },
};

export function SeasonalTheme() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [variant, setVariant] = useState<Variant>("default");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const resolved = resolveVariant();
    setVariant(resolved);
    document.documentElement.dataset.season = resolved;

    if (resolved !== "default") {
      try {
        if (window.sessionStorage.getItem(`season-dismissed-${resolved}`)) {
          setDismissed(true);
        }
      } catch {
        // sessionStorage может быть недоступен — плашка просто покажется
      }
    }

    return () => {
      document.documentElement.removeAttribute("data-season");
    };
  }, []);

  // Анимированные частицы: снег / конфетти / лепестки на canvas поверх страницы
  useEffect(() => {
    if (variant === "default") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cfg = CONFIG[variant];
    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    const spawn = (initial: boolean): Particle => ({
      x: rand(0, width),
      y: initial ? rand(-height, height) : rand(-20, -5),
      size: rand(cfg.minSize, cfg.maxSize),
      vy: rand(cfg.minSpeed, cfg.maxSpeed),
      vx: rand(-0.15, 0.15),
      angle: rand(0, Math.PI * 2),
      va: rand(-0.02, 0.02),
      color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
      swayPhase: rand(0, Math.PI * 2),
    });
    const particles: Particle[] = Array.from({ length: cfg.count }, () => spawn(true));

    let t = 0;
    const tick = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 1.4 + p.swayPhase) * 0.35;
        p.angle += p.va;

        if (p.y > height + 12) Object.assign(p, spawn(false));
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (cfg.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (cfg.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [variant]);

  if (variant === "default") return null;

  const greeting = GREETINGS[variant];
  const Icon = greeting.Icon;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(`season-dismissed-${variant}`, "1");
    } catch {
      // не критично
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[35]"
      />
      {!dismissed && (
        <div
          role="status"
          className="pointer-events-none fixed inset-x-0 top-[74px] z-[45] flex justify-center px-4 lg:top-[92px]"
        >
          <div className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full border border-border bg-card/90 py-2 pl-4 pr-2.5 shadow-lift backdrop-blur-md">
            <Icon
              className={`h-4 w-4 shrink-0 ${greeting.iconClass}`}
              strokeWidth={2.2}
            />
            <p className="text-[13px] font-bold leading-tight text-foreground sm:text-sm">
              {greeting.title}{" "}
              <span className="hidden font-medium text-muted-foreground md:inline">
                — {greeting.text}
              </span>
            </p>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Скрыть поздравление"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
