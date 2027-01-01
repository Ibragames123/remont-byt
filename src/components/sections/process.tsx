import { PROCESS_STEPS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

export function Process() {
  return (
    <section id="process" className="scroll-mt-20 border-y border-border/70 bg-white py-16 sm:py-24">
      <div className="container">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand sm:text-[13px]">
              Как проходит ремонт
            </p>
            <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[42px]">
              Пять простых шагов — без сюрпризов
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Вы заранее знаете, что будет дальше и сколько это стоит. Ремонт проходит
              у вас дома, на глазах.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-5 lg:gap-4">
          {PROCESS_STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.07}>
              <div
                className={`relative flex h-full gap-4 rounded-2xl border border-border/80 bg-background/60 p-5 transition-all duration-300 hover:border-brand/30 hover:bg-white hover:shadow-card lg:flex-col lg:gap-3 ${
                  index !== PROCESS_STEPS.length - 1
                    ? "after:absolute after:-bottom-[18px] after:left-[27px] after:top-[54px] after:w-px after:bg-border lg:after:hidden"
                    : ""
                }`}
              >
                <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-sm font-extrabold text-brand lg:h-12 lg:w-12">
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
      </div>
    </section>
  );
}
