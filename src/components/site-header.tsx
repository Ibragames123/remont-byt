"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, MessageCircle, Phone, Wrench, X } from "lucide-react";
import { CONTACT, whatsappLink } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { MaxIcon } from "@/components/icons/max-icon";

const NAV = [
  { href: "/#uslugi", label: "Услуги" },
  { href: "/#process", label: "Как проходит ремонт" },
  { href: "/#otzyvy", label: "Отзывы" },
  { href: "/#faq", label: "Вопросы" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-border bg-card/95 shadow-card backdrop-blur-none sm:backdrop-blur-md"
          : "border-transparent bg-background/95 backdrop-blur-none sm:bg-background/80 sm:backdrop-blur-sm"
      }`}
    >
      <div className="container flex h-16 items-center justify-between gap-2 lg:h-20">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-brand"
          aria-label="На главную — ремонт бытовой техники в Ставрополе и Михайловске"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B2A47] to-ink-deep text-white shadow-sm ring-1 ring-white/10 lg:h-10 lg:w-10">
            <Wrench className="h-[18px] w-[18px] text-brand" strokeWidth={2.4} />
          </span>
          <span className="hidden min-w-0 flex-col leading-tight min-[360px]:flex">
            <span className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-foreground lg:text-base">
              Мастер на дому
            </span>
            <span className="hidden whitespace-nowrap text-[11px] font-medium text-muted-foreground min-[560px]:block">
              Ставрополь и Михайловск · 8 лет опыта
            </span>
          </span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-6 xl:gap-7 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-foreground/75 transition-colors hover:text-brand"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 lg:gap-3">
          <ThemeToggle />

          <a
            href={CONTACT.phoneHref}
            className="flex items-center gap-2 rounded-xl px-1.5 py-2 text-sm font-extrabold text-foreground transition-colors hover:text-brand lg:px-3"
            aria-label={`Позвонить мастеру: ${CONTACT.phoneDisplay}`}
          >
            <Phone className="h-4 w-4 text-brand lg:hidden" strokeWidth={2.5} />
            <span className="hidden whitespace-nowrap text-[13px] min-[600px]:inline sm:text-sm">
              {CONTACT.phoneDisplay}
            </span>
          </a>

          <Button asChild size="sm" className="hidden lg:inline-flex">
            <Link href="/#zayavka">Вызвать мастера</Link>
          </Button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground lg:hidden"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Мобильная навигация"
          className="border-t border-border bg-card px-5 pb-5 pt-2 lg:hidden"
        >
          <div className="flex flex-col">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-border/60 py-3.5 text-base font-semibold text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2.5">
              <Button asChild>
                <Link href="/#zayavka" onClick={() => setMenuOpen(false)}>
                  Вызвать мастера
                </Link>
              </Button>
              <div className="grid grid-cols-2 gap-2.5">
                <Button asChild variant="outline" className="w-full">
                  <a href={whatsappLink("Здравствуйте! Нужна помощь с бытовой техникой.")} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <a href={CONTACT.maxProfile} target="_blank" rel="noopener noreferrer" aria-label="Написать в MAX">
                    <MaxIcon className="h-[18px] w-[18px]" />
                    MAX
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
