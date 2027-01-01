import { CheckCircle2 } from "lucide-react";
import { FREE_NOTE, PROCESS_STEPS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

export function Process() {
  return (
    <section
      id="process"
      className="relative scroll-mt-20 border-y border-border/70 bg-muted/40 py-16 sm:py-24"
    >
      <div className="container">
        <Reveal>
          <div className="max-w-2xl">
            <p className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-xs font-extrabold uppercase tracking-[0.16em] text-transparent dark:from-cyan-300 dark:to-violet-300 sm:text-[13px]">
              Как проходит ремонт
            </p>
            <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-foreground sm:text-4xl lg:text-[42px]">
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
                className={`group relative flex h-full gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lift sm:flex-col sm:gap-3 ${
                  index !== PROCESS_STEPS.length - 1
                    ? "max-sm:after:absolute max-sm:after:-bottom-[18px] max-sm:after:left-[27px] max-sm:after:top-[54px] max-sm:after:w-px max-sm:after:bg-gradient-to-b max-sm:after:from-brand/50 max-sm:after:to-transparent"
                    : ""
                }`}
              >
                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B2A47] to-ink-deep text-sm font-extrabold text-brand shadow-sm ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
                  {step.number}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-foreground sm:text-[17px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
                    {step.text}
                  </p>
                  <p className="mt-3 inline-flex rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-foreground/75 ring-1 ring-border/70">
                    {step.time}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <p className="flex items-center gap-3 text-base font-extrabold text-foreground sm:text-lg">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-300" />
              Вы платите только после того, как согласитесь с ценой
            </p>
            <p className="text-sm text-muted-foreground">{FREE_NOTE}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
