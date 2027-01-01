import {
  Eye,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Stethoscope,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { TRUST_ITEMS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

const ICONS: Record<string, LucideIcon> = {
  pin: MapPin,
  stethoscope: Stethoscope,
  wallet: Wallet,
  shield: ShieldCheck,
  eye: Eye,
  package: PackageCheck,
};

export function Trust() {
  return (
    <section aria-label="Почему выбирают меня" className="relative overflow-hidden py-12 sm:py-16">
      {/* Мягкое неоновое свечение за карточками (в светлой теме — едва заметное) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[280px] w-[640px] -translate-x-1/2 rounded-full bg-cyan-400/10 blur-[52px] sm:blur-[110px] dark:bg-cyan-400/[0.07]"
      />
      <div className="container relative">
        <h2 className="sr-only">Почему выбирают меня</h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {TRUST_ITEMS.map((item, index) => {
            const Icon = ICONS[item.icon];
            return (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="group flex h-full items-start gap-3.5 rounded-2xl border border-border/80 bg-card p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:shadow-lift dark:hover:border-cyan-300/30 sm:p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-500 text-white shadow-glow-cyan transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-extrabold text-foreground sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
                      {item.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
