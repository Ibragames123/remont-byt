import {
  Clock3,
  Eye,
  PackageCheck,
  ShieldCheck,
  Stethoscope,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { TRUST_ITEMS } from "@/lib/constants";
import { Reveal } from "@/components/reveal";

const ICONS: Record<string, LucideIcon> = {
  clock: Clock3,
  stethoscope: Stethoscope,
  shield: ShieldCheck,
  eye: Eye,
  package: PackageCheck,
  wallet: Wallet,
};

export function Trust() {
  return (
    <section aria-label="Почему выбирают меня" className="bg-white py-12 sm:py-16">
      <div className="container">
        <h2 className="sr-only">Почему выбирают меня</h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {TRUST_ITEMS.map((item, index) => {
            const Icon = ICONS[item.icon];
            return (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="group flex h-full items-start gap-3.5 rounded-2xl border border-border/80 bg-background/60 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:bg-white hover:shadow-card sm:p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <Icon className="h-5 w-5" strokeWidth={2.1} />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-extrabold text-ink sm:text-base">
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
