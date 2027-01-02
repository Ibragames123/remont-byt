import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CookingPot,
  Refrigerator,
  UtensilsCrossed,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";
import { FREE_NOTE, SERVICE_COST_NOTE, SERVICES } from "@/lib/constants";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const ICONS: Record<string, LucideIcon> = {
  washer: WashingMachine,
  fridge: Refrigerator,
  dishwasher: UtensilsCrossed,
  builtin: CookingPot,
};

export function Services() {
  return (
    <section id="uslugi" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-24 h-[380px] w-[380px] rounded-full bg-violet-500/10 blur-[52px] sm:blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-24 h-[340px] w-[340px] rounded-full bg-cyan-400/10 blur-[52px] sm:blur-[110px]"
      />
      <div className="container relative">
        <Reveal>
          <div className="max-w-2xl">
            <p className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-xs font-extrabold uppercase tracking-[0.16em] text-transparent dark:from-cyan-300 dark:to-violet-300 sm:text-[13px]">
              Услуги
            </p>
            <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-foreground sm:text-4xl lg:text-[42px]">
              Что ремонтирую на дому
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Выезд и диагностика по Ставрополю и Михайловску{" "}
              <strong className="font-bold text-foreground">бесплатны</strong>.
              Стоимость ремонта называю только после осмотра — до того, как вы согласитесь
              на работу.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:gap-6">
          {SERVICES.map((service, index) => {
            const Icon = ICONS[service.icon];
            return (
              <Reveal key={service.id} delay={index * 0.07}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lift sm:p-7">
                  {/* Градиентная линия сверху при наведении — отсылка к неоновой окантовке референса */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-6 top-0 h-[3px] rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-brand-light text-brand transition-all duration-300 group-hover:bg-ink group-hover:text-brand">
                      <Icon className="h-6 w-6" strokeWidth={1.9} />
                    </span>
                    <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-300">
                      Выезд 0 ₽
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-foreground sm:text-[22px]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>

                  <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Частые поломки
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {service.breakdowns.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-foreground/80">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                          strokeWidth={2.6}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 border-t border-border/70 pt-4">
                    <p className="text-sm font-bold text-foreground">{SERVICE_COST_NOTE}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <a
                        href="#zayavka"
                        className="inline-flex items-center gap-1 text-sm font-bold text-brand transition-colors hover:text-brand-hover"
                      >
                        Узнать стоимость
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <Link
                        href={`/${service.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-foreground/70 transition-colors hover:text-foreground"
                      >
                        Подробнее
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <div className="relative mt-6 flex flex-col items-start justify-between gap-4 overflow-hidden rounded-3xl bg-ink-deep px-6 py-6 text-white shadow-glass sm:flex-row sm:items-center sm:px-8 sm:py-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-[260px] w-[260px] rounded-full bg-cyan-500/25 blur-[40px] sm:blur-[80px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 left-1/4 h-[220px] w-[220px] rounded-full bg-violet-600/25 blur-[40px] sm:blur-[80px]"
            />
            <div className="relative">
              <p className="text-base font-extrabold sm:text-lg">
                Не нашли свою поломку или технику?
              </p>
              <p className="mt-1 text-sm text-white/75">
                Опишите, что случилось — подскажу, что можно сделать, а точную стоимость
                назову после бесплатного осмотра.
              </p>
            </div>
            <Button asChild className="relative w-full shrink-0 sm:w-auto">
              <a href="#zayavka">Вызвать мастера бесплатно</a>
            </Button>
          </div>
        </Reveal>

        <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
          {FREE_NOTE}
        </p>
      </div>
    </section>
  );
}
