import { CheckCircle2 } from "lucide-react";
import { FREE_NOTE, PROCESS_STEPS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

export function Process() {
  return (
    <section id="process" className="scroll-mt-20 border-t border-border/70 bg-white py-16 sm:py-24">
      <div className="container">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand sm:text-[13px]">
              Как проходит ремонт
            </p>
            <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[42px]">
              Шесть простых шагов — без сюрпризов
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Выезд и диагностика ничего не стоят. О цене ремонта мы договариваемся до
              начала работ, а всё происходящее вы видите своими глазами.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {PROCESS_STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.05}>
              <div
                className={`relative flex h-full gap-4 rounded-2xl border border-border/80 bg-background/60 p-5 transition-all duration-300 hover:border-brand/30 hover:bg-white hover:shadow-card sm:flex-col sm:gap-3 ${
                  index !== PROCESS_STEPS.length - 1
                    ? "max-sm:after:absolute max-sm:after:-bottom-[18px] max-sm:after:left-[27px] max-sm:after:top-[54px] max-sm:after:w-px max-sm:after:bg-border"
                    : ""
                }`}
              >
                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-sm font-extrabold text-brand sm:h-12 sm:w-12">
                  {step.number}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-ink sm:text-[17px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
                    {step.text}
                  </p>
                  <p className="mt-3 inline-flex rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft shadow-sm ring-1 ring-border/70">
                    {step.time}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <p className="flex items-center gap-3 text-base font-extrabold text-ink sm:text-lg">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
              Вы платите только после того, как согласитесь с ценой
            </p>
            <span className="text-xs font-semibold text-emerald-800 sm:max-w-[280px] sm:text-right">
              Выезд и диагностика бесплатны в любом случае
            </span>
          </div>
          <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
            {FREE_NOTE}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
