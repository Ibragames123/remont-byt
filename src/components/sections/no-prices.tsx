import { BadgeCheck, CheckCircle2, FileCheck2, Handshake, Info } from "lucide-react";
import { FREE_NOTE, NO_PRICE_REASONS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

const ICONS = [BadgeCheck, FileCheck2, Handshake];

export function NoPrices() {
  return (
    <section
      id="pochemu-bez-tsen"
      className="relative scroll-mt-20 overflow-hidden border-y border-border/70 bg-gradient-to-b from-accent via-background to-background py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-[720px] -translate-x-1/2 rounded-full bg-brand/10 blur-[52px] sm:blur-[110px]"
      />
      <div className="container relative">
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-card sm:p-10 lg:p-12">
          <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
            <Reveal>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand sm:text-[13px]">
                  Честно о ценах
                </p>
                <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-foreground sm:text-4xl">
                  Почему у меня нет цен на сайте
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-foreground/80 sm:text-base">
                  Каждая поломка индивидуальна, поэтому цену называю после осмотра. Так вы
                  не переплачиваете за лишние работы.
                </p>

                <div className="mt-7 flex items-start gap-3 rounded-2xl border border-brand/25 bg-brand-light px-4 py-4">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <p className="text-[13px] font-semibold leading-relaxed text-foreground sm:text-sm">
                    {FREE_NOTE}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <ul className="space-y-3.5">
                {NO_PRICE_REASONS.map((item, index) => {
                  const Icon = ICONS[index];
                  return (
                    <li
                      key={item.title}
                      className="flex items-start gap-4 rounded-2xl border border-border/80 bg-muted/50 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/35 hover:bg-card hover:shadow-card"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-500 text-white shadow-glow-cyan">
                        <Icon className="h-5 w-5" strokeWidth={2.1} />
                      </span>
                      <div>
                        <h3 className="text-base font-extrabold text-foreground">{item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {item.text}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <p className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-border/70 pt-6 text-center text-xs font-semibold text-muted-foreground sm:text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
              Выезд и диагностика — бесплатно. Ремонт — платный, по согласованной с вами цене.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
