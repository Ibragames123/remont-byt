import {
  ArrowUpRight,
  Check,
  CookingPot,
  Refrigerator,
  UtensilsCrossed,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";
import { SERVICES } from "@/lib/constants";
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
    <section id="uslugi" className="scroll-mt-20 bg-background py-16 sm:py-24">
      <div className="container">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand sm:text-[13px]">
              Услуги и цены
            </p>
            <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[42px]">
              Что ремонтирую и сколько это стоит
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Цены указаны <strong className="font-bold text-ink">«от» — за работу</strong>.
              Точную стоимость называю после диагностики, до начала ремонта. Запчасти
              покупаем только если вы согласны.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:gap-6">
          {SERVICES.map((service, index) => {
            const Icon = ICONS[service.icon];
            return (
              <Reveal key={service.id} delay={index * 0.07}>
                <article className="group flex h-full flex-col rounded-3xl border border-border/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lift sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-brand-light text-brand transition-colors duration-300 group-hover:bg-ink group-hover:text-brand">
                      <Icon className="h-6 w-6" strokeWidth={1.9} />
                    </span>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-muted-foreground">от</p>
                      <p className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">
                        {service.priceFrom}
                      </p>
                    </div>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-ink sm:text-[22px]">
                    {service.title}
                  </h3>

                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Частые поломки
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {service.breakdowns.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-ink-soft">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                          strokeWidth={2.6}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Диагностика бесплатно
                    </span>
                    <a
                      href="#zayavka"
                      className="inline-flex items-center gap-1 text-sm font-bold text-brand transition-colors hover:text-brand-hover"
                    >
                      Вызвать мастера
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-ink/10 bg-ink px-6 py-5 text-white sm:flex-row sm:items-center sm:px-8 sm:py-6">
            <div>
              <p className="text-base font-extrabold sm:text-lg">
                Не нашли свою поломку или технику?
              </p>
              <p className="mt-1 text-sm text-white/75">
                Опишите, что случилось — подскажу по телефону, что можно сделать и примерно сколько это стоит.
              </p>
            </div>
            <Button asChild className="w-full shrink-0 sm:w-auto">
              <a href="#zayavka">Описать проблему</a>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
