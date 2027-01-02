"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
  }
}

/**
 * Яндекс Метрика. Включается переменной NEXT_PUBLIC_YANDEX_METRIKA_ID
 * в .env.local на сервере (номер счётчика). Важно: NEXT_PUBLIC_* встраивается
 * в бандл при сборке — после изменения переменной нужна пересборка.
 * Без переменной компонент ничего не рендерит (dev/preview статистику не портят).
 * Скрипт ставится beforeInteractive в <head>: так Метрика успевает отправить
 * просмотр, даже если посетитель сразу закрыл страницу (рекомендация Яндекса).
 *
 * Цели (создаются в кабинете Метрики как «JavaScript-событие»):
 * - lead_submit — успешная отправка формы заявки;
 * - phone_click — клик по номеру телефона;
 * - whatsapp_click / max_click — клики в мессенджеры;
 * - review_submit — отправка отзыва с сайта.
 */
const COUNTER_ID = Number(process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID);
const HAS_COUNTER = Number.isFinite(COUNTER_ID) && COUNTER_ID > 0;

export function trackMetrikaGoal(goal: string) {
  if (!HAS_COUNTER || typeof window === "undefined") return;
  window.ym?.(COUNTER_ID, "reachGoal", goal);
}

export function YandexMetrika() {
  const pathname = usePathname();
  const isInitialRouteRef = useRef(true);
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  // Визиты при клиентской навигации: первый рендер уже засчитал init,
  // при сменах маршрута между страницами услуг досылаем hit.
  useEffect(() => {
    if (!HAS_COUNTER || isAdmin || !pathname) return;
    if (isInitialRouteRef.current) {
      isInitialRouteRef.current = false;
      return;
    }
    const url = `${window.location.pathname}${window.location.search}`;
    window.ym?.(COUNTER_ID, "hit", url);
  }, [pathname, isAdmin]);

  // Клики по телефону и мессенджерам одним делегированным слушателем:
  // так не нужно помечать каждую ссылку на сайте.
  useEffect(() => {
    if (!HAS_COUNTER || isAdmin) return;

    const handler = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const link = target?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) {
        trackMetrikaGoal("phone_click");
      } else if (href.includes("wa.me") || href.includes("whatsapp")) {
        trackMetrikaGoal("whatsapp_click");
      } else if (href.includes("max.ru")) {
        trackMetrikaGoal("max_click");
      }
    };

    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [isAdmin]);

  if (!HAS_COUNTER || isAdmin) return null;

  // Сам инлайн-скрипт счётчика рендерится первым в <body> напрямую из root layout
  // серверной разметкой, здесь остаётся только noscript-пиксель.
  return (
    <noscript>
      <img
        src={`https://mc.yandex.ru/watch/${COUNTER_ID}`}
        style={{ position: "absolute", left: "-9999px" }}
        alt=""
      />
    </noscript>
  );
}
