"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    // На сенсорных устройствах — нативный скролл: Lenis только добавляет
    // нагрузку rAF-цикла и рывки при прокрутке. Якоря обрабатывает CSS scroll-behavior.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    // Плавный переход к якорям через Lenis (и #id, и /#id на этой же странице)
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname) return; // на другую страницу — обычная навигация
      if (!url.hash || url.hash === "#") return;
      const element = document.querySelector(url.hash);
      if (!element) return;
      event.preventDefault();
      lenis.scrollTo(element as HTMLElement, { offset: -84 });
    };

    // Переход с другой страницы по ссылке вида /#uslugi: после загрузки прокрутить к якорю
    if (window.location.hash.length > 1) {
      const initialTarget = document.querySelector(window.location.hash);
      if (initialTarget) {
        requestAnimationFrame(() => {
          lenis.scrollTo(initialTarget as HTMLElement, { offset: -84 });
        });
      }
    }

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}
