"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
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
 * Какой дизайн сейчас активен — только по календарю:
 * зима — 1 декабря … 31 января, 23 февраля, 8 марта, 9 мая;
 * весна / лето / осень — обычный (базовый) дизайн.
 */
function resolveVariant(): Variant {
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
  left: number; // % по ширине экрана
  size: number; // px
  color: string;
  duration: number; // с, время одного падения
  delay: number; // с, отрицательная задержка (старт с середины экрана)
  drift: number; // px, горизонтальное покачивание
  spin: number; // deg за одно падение
  opacity: number;
}

const CONFIG: Record<
  Holiday,
  {
    count: number;
    colors: string[];
    minSize: number;
    maxSize: number;
    minDuration: number;
    maxDuration: number;
    shape: "circle" | "rect" | "petal";
  }
> = {
  winter: {
    count: 80,
    colors: ["rgba(255,255,255,0.95)", "rgba(186,230,253,0.85)", "rgba(125,211,252,0.7)"],
    minSize: 2,
    maxSize: 5,
    minDuration: 9,
    maxDuration: 16,
    shape: "circle",
  },
  defender: {
    count: 42,
    colors: ["#D9A62B", "#8A9160", "#EDE6D6", "#A63A2A"],
    minSize: 4,
    maxSize: 8,
    minDuration: 6,
    maxDuration: 10,
    shape: "rect",
  },
  march8: {
    count: 36,
    colors: ["#F9A8D4", "#F472B6", "#FBCFE8", "#F6C6DA"],
    minSize: 4,
    maxSize: 8,
    minDuration: 10,
    maxDuration: 16,
    shape: "petal",
  },
  victory: {
    count: 52,
    colors: ["#E3B341", "#C8402A", "#F3EFE6", "#4C7A57"],
    minSize: 4,
    maxSize: 8,
    minDuration: 6,
    maxDuration: 10,
    shape: "rect",
  },
};

export function SeasonalTheme() {
  const [variant, setVariant] = useState<Variant>("default");
  const [dismissed, setDismissed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const resolved = resolveVariant();
    setVariant(resolved);
    document.documentElement.dataset.season = resolved;
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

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

  // Частицы на CSS-анимациях (transform): композитор браузера крутит их сам,
  // поэтому снег не замирает при скролле на мобильных (canvas/rAF там встаёт на паузу)
  // и почти не грузит главный поток.
  const particles = useMemo<Particle[]>(() => {
    if (variant === "default") return [];
    const cfg = CONFIG[variant];
    const narrow = window.innerWidth < 640;
    const count = narrow ? Math.ceil(cfg.count * 0.45) : cfg.count;
    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    return Array.from({ length: count }, () => {
      const duration = rand(cfg.minDuration, cfg.maxDuration);
      return {
        left: rand(-2, 102),
        size: rand(cfg.minSize, cfg.maxSize),
        color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
        duration,
        delay: -rand(0, duration),
        drift: rand(-28, 28),
        spin: cfg.shape === "circle" ? 0 : rand(180, 540),
        opacity: rand(0.55, 1),
      };
    });
  }, [variant]);

  if (variant === "default") return null;

  const cfg = CONFIG[variant];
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
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[35] overflow-hidden"
        >
          {particles.map((particle, index) => {
            const shapeStyle: CSSProperties = {
              width: particle.size,
              height:
                cfg.shape === "circle"
                  ? particle.size
                  : particle.size * (cfg.shape === "rect" ? 0.66 : 0.6),
              borderRadius:
                cfg.shape === "circle" ? "50%" : cfg.shape === "rect" ? "2px" : "60% 40% 60% 40%",
            };
            const style = {
              left: `${particle.left}%`,
              backgroundColor: particle.color,
              opacity: particle.opacity,
              animationDuration: `${particle.duration}s`,
              animationDelay: `${particle.delay}s`,
              "--drift": `${particle.drift}px`,
              "--spin": `${particle.spin}deg`,
              ...shapeStyle,
            } as unknown as CSSProperties;
            return <span key={index} className="seasonal-particle" style={style} />;
          })}
        </div>
      )}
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
