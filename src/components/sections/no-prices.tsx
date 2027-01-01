import { BadgeCheck, CheckCircle2, FileCheck2, Handshake, Info } from "lucide-react";
import { FREE_NOTE, NO_PRICE_REASONS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

const ICONS = [BadgeCheck, FileCheck2, Handshake];

export function NoPrices() {
  return (
    <section
      id="pochemu-bez-tsen"
      className="scroll-mt-20 border-y border-brand/15 bg-[#FFF5EE] py-16 sm:py-24"
    >
      <div className="container">
        <div className="rounded-3xl border border-border/80 bg-white p-6 shadow-card sm:p-10 lg:p-12">
          <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
            <Reveal>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand sm:text-[13px]">
                  Честно о ценах
                </p>
                <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-ink sm:text-4xl">
                  Почему у меня нет цен на сайте
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink-soft sm:text-base">
                  Каждая поломка индивидуальна, поэтому цену называю после осмотра. Так вы
                  не переплачиваете за лишние работы.
                </p>

                <div className="mt-7 flex items-start gap-3 rounded-2xl border border-brand/25 bg-brand-light px-4 py-4">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <p className="text-[13px] font-semibold leading-relaxed text-ink sm:text-sm">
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
                      className="flex items-start gap-4 rounded-2xl border border-border/80 bg-background/60 p-5 transition-colors hover:border-brand/30 hover:bg-white"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-brand">
                        <Icon className="h-5 w-5" strokeWidth={2.1} />
                      </span>
                      <div>
                        <h3 className="text-base font-extrabold text-ink">{item.title}</h3>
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
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Выезд и диагностика — бесплатно. Ремонт — платный, по согласованной с вами цене.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
