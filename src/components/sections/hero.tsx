"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  Check,
  Clock3,
  CookingPot,
  MessageCircle,
  Phone,
  Refrigerator,
  Send,
  ShieldCheck,
  UtensilsCrossed,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";
import { animate, stagger, type JSAnimation } from "animejs";
import { CONTACT, whatsappLink } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { MaxIcon } from "@/components/icons/max-icon";

const APPLIANCES: { icon: LucideIcon; label: string; aria: string }[] = [
  { icon: WashingMachine, label: "Стиралки", aria: "Ремонт стиральных машин" },
  { icon: Refrigerator, label: "Холодильники", aria: "Ремонт холодильников" },
  { icon: UtensilsCrossed, label: "Посудомойки", aria: "Ремонт посудомоечных машин" },
  { icon: CookingPot, label: "Встройка", aria: "Ремонт встраиваемой техники" },
];

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const q = (selector: string) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector));

    const animations: JSAnimation[] = [];

    // Появление левого блока: стаггер fade + подъём
    animations.push(
      animate(q("[data-hero]"), {
        opacity: [0, 1],
        translateY: [28, 0],
        duration: 900,
        delay: stagger(90, { start: 60 }),
        ease: "outExpo",
      })
    );

    // Фото техники: мягкий зум-появление
    animations.push(
      animate(q("[data-hero-img]"), {
        opacity: [0, 1],
        scale: [0.95, 1],
        duration: 1100,
        delay: 180,
        ease: "outExpo",
      })
    );

    // Плавающие карточки: «выпрыгивание» с пружинкой
    animations.push(
      animate(q("[data-hero-chip]"), {
        opacity: [0, 1],
        scale: [0.7, 1],
        duration: 650,
        delay: stagger(160, { start: 550 }),
        ease: "outBack",
      })
    );

    // Бесконечное плавное парение внутренних карточек
    animations.push(
      animate(q("[data-float]"), {
        translateY: [0, -9],
        duration: 2800,
        delay: stagger(450),
        ease: "inOutQuad",
        loop: true,
        alternate: true,
      })
    );

    // Дрейф неоновых пятен фона
    animations.push(
      animate(q("[data-orb]"), {
        translateX: [0, 26],
        translateY: [0, -18],
        scale: [1, 1.08],
        duration: 5200,
        delay: stagger(900),
        ease: "inOutQuad",
        loop: true,
        alternate: true,
      })
    );

    return () => animations.forEach((anim) => anim.revert());
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative overflow-hidden bg-ink-deep pb-16 pt-10 text-white sm:pb-20 sm:pt-14 lg:pb-28 lg:pt-20"
    >
      {/* Неоновые пятна фона (циан / фиолет / тёплый оранжевый) */}
      <div
        aria-hidden="true"
        data-orb
        className="pointer-events-none absolute -top-40 right-[6%] h-[440px] w-[440px] rounded-full bg-cyan-500/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        data-orb
        className="pointer-events-none absolute -left-44 top-1/3 h-[400px] w-[400px] rounded-full bg-violet-600/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        data-orb
        className="pointer-events-none absolute -bottom-48 right-1/4 h-[360px] w-[360px] rounded-full bg-brand/20 blur-[120px]"
      />
      {/* Тонкая светящаяся сетка */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 75%)",
        }}
      />
      {/* Светящаяся линия по нижнему краю — как золотая окантовка на референсе */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
      />

      <div className="container relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <div
              data-hero
              className="anime-hidden mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-extrabold text-emerald-200 backdrop-blur-sm sm:text-[13px]"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              Выезд и диагностика — 0 ₽
            </div>

            <h1
              data-hero
              className="anime-hidden text-balance text-[30px] font-extrabold leading-[1.16] tracking-[-0.025em] sm:text-[42px] lg:text-[50px] xl:text-[54px]"
            >
              Ремонт бытовой техники на дому в Ставрополе и Михайловске —{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-orange-300 bg-clip-text text-transparent">
                выезд и диагностика бесплатно
              </span>
            </h1>

            <p
              data-hero
              className="anime-hidden mt-5 text-[15px] font-semibold text-white/85 sm:mt-6 sm:text-lg"
            >
              8 лет опыта · Гарантия 3 месяцев · Мастер приедет в день обращения
            </p>

            <div
              data-hero
              className="anime-hidden mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            >
              <Button
                asChild
                size="lg"
                className="w-full whitespace-normal px-5 text-[15px] leading-snug sm:w-auto sm:px-7 sm:text-base"
              >
                <a href={CONTACT.phoneHref}>
                  <Phone className="h-[18px] w-[18px] shrink-0" />
                  Вызвать мастера бесплатно
                </a>
              </Button>
              <div className="grid grid-cols-3 gap-2.5 sm:flex sm:items-center sm:gap-3">
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/25 bg-white/[0.07] px-2 text-[13px] text-white backdrop-blur-sm hover:border-cyan-300/40 hover:bg-white/15 sm:h-14 sm:px-5 sm:text-sm"
                >
                  <a
                    href={whatsappLink(
                      "Здравствуйте! Сломалась бытовая техника, нужен мастер в Ставрополе и Михайловске."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Написать в WhatsApp"
                  >
                    <MessageCircle className="h-[18px] w-[18px] shrink-0 text-[#4ADE80]" />
                    WhatsApp
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/25 bg-white/[0.07] px-2 text-[13px] text-white backdrop-blur-sm hover:border-cyan-300/40 hover:bg-white/15 sm:h-14 sm:px-5 sm:text-sm"
                >
                  <a
                    href={CONTACT.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Написать в Telegram"
                  >
                    <Send className="h-[17px] w-[17px] shrink-0 text-sky-400" />
                    Telegram
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/25 bg-white/[0.07] px-2 text-[13px] text-white backdrop-blur-sm hover:border-cyan-300/40 hover:bg-white/15 sm:h-14 sm:px-5 sm:text-sm"
                >
                  <a
                    href={CONTACT.maxProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Написать в MAX"
                  >
                    <MaxIcon className="h-[18px] w-[18px] shrink-0" />
                    MAX
                  </a>
                </Button>
              </div>
            </div>

            <div
              data-hero
              className="anime-hidden mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/70 sm:text-sm"
            >
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-orange-300" strokeWidth={3} />
                Оставьте заявку — перезвоню за 15 минут
              </span>
              <a
                href="#zayavka"
                className="inline-flex items-center gap-1 font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:text-cyan-200"
              >
                Описать проблему
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </div>

            {/* Ряд типов техники — стеклянные плашки в духе референса */}
            <div
              data-hero
              className="anime-hidden mt-8 grid grid-cols-2 gap-2.5 sm:max-w-md lg:max-w-none lg:grid-cols-4"
            >
              {APPLIANCES.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href="#uslugi"
                    aria-label={item.aria}
                    className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-3 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.09]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/25 to-violet-500/25 text-cyan-200 ring-1 ring-white/10">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                    </span>
                    <span className="text-left text-[12px] font-bold leading-tight text-white/85">
                      {item.label}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[480px] lg:max-w-none">
            {/* Медленно вращающееся пунктирное кольцо за фото */}
            <div
              aria-hidden="true"
              className="absolute -right-10 -top-12 hidden h-64 w-64 animate-[spin_46s_linear_infinite] rounded-full border border-dashed border-cyan-300/20 sm:block"
            />

            <div
              data-hero-img
              className="anime-hidden relative rounded-[28px] bg-gradient-to-br from-cyan-300/60 via-white/15 to-violet-500/50 p-px shadow-glass"
            >
              <div className="relative aspect-[4/4.4] overflow-hidden rounded-[27px] bg-ink-deep sm:aspect-[4/4.1] lg:aspect-[4/4.6]">
                <Image
                  src="/images/appliances-hero.jpg"
                  alt="Современная бытовая техника — стиральная машина, холодильник, посудомоечная машина и духовой шкаф в тёмной студии с неоновой подсветкой"
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 42vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05070F]/80 via-transparent to-[#05070F]/25"
                />
              </div>
            </div>

            {/* Плавающая карточка с ключевым обещанием */}
            <div
              data-hero-chip
              className="anime-hidden absolute -bottom-5 left-3 right-3 sm:-left-6 sm:right-auto sm:max-w-[320px] lg:-bottom-7 lg:-left-8"
            >
              <div
                data-float
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.09] p-4 shadow-glass backdrop-blur-xl"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F0763A] to-[#D6541E] text-white shadow-glow-brand">
                  <Clock3 className="h-5 w-5" strokeWidth={2.3} />
                </span>
                <div className="leading-snug">
                  <p className="text-sm font-extrabold text-white">
                    Выезд и диагностика — 0 ₽
                  </p>
                  <p className="text-xs text-white/70">
                    Стоимость ремонта — только после осмотра
                  </p>
                </div>
              </div>
            </div>

            {/* Бейдж гарантии */}
            <div
              data-hero-chip
              className="anime-hidden absolute right-3 top-3 hidden sm:block"
            >
              <div
                data-float
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/45 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md"
              >
                <ShieldCheck className="h-4 w-4 text-orange-300" />
                Гарантия 3 месяца
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
