import { Check, MessageCircle, Phone, Send } from "lucide-react";
import { CONTACT, FREE_NOTE, whatsappLink } from "@/lib/constants";
import { Reveal } from "@/components/reveal";
import { LeadForm } from "@/components/lead-form";
import { MaxIcon } from "@/components/icons/max-icon";
import Image from "next/image";

const REASSURANCE = [
  "Бесплатный выезд по Ставрополю и Михайловску",
  "Бесплатная диагностика на дому",
  "Цена фиксируется до начала ремонта",
  "Гарантия 3 месяца на работу",
];

export function CtaForm() {
  return (
    <section
      id="zayavka"
      className="relative scroll-mt-20 overflow-hidden bg-ink-deep py-16 text-white sm:py-24"
    >
      {/* Неоновое свечение как в hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-violet-600/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-[280px] w-[280px] rounded-full bg-brand/15 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 40%, black 20%, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent"
      />

      <div className="container relative">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <Reveal>
            <div className="lg:pt-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-orange-300 sm:text-[13px]">
                Вызвать мастера бесплатно
              </p>
              <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] sm:text-4xl lg:text-[42px]">
                Опишите проблему — мастер перезвонит в течение 15 минут и назовет
                предварительную стоимость по телефону
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-white/75 sm:text-base">
                Расскажите, что случилось с техникой. Я сам перезвоню, подскажу, что можно
                сделать, и назову время бесплатного выезда. Точную цену — после осмотра,
                до начала работ.
              </p>

              <ul className="mt-7 space-y-3">
                {REASSURANCE.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-white/90">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F0763A] to-[#D6541E] text-white shadow-glow-brand">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-9 rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-glass backdrop-blur-md">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/60">
                  Или свяжитесь напрямую
                </p>
                <a
                  href={CONTACT.phoneHref}
                  className="mt-2 inline-flex items-center gap-2.5 text-xl font-extrabold text-white transition-colors hover:text-orange-300 sm:text-2xl"
                >
                  <Phone className="h-5 w-5 text-orange-300" />
                  {CONTACT.phoneDisplay}
                </a>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={whatsappLink("Здравствуйте! Хочу вызвать мастера по ремонту техники.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-[#0B2E1B] transition-transform hover:-translate-y-0.5"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                  <a
                    href={CONTACT.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-bold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                  >
                    <Send className="h-4 w-4 text-sky-400" />
                    Telegram
                  </a>
                  <a
                    href={CONTACT.maxProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Написать в MAX"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-bold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                  >
                    <MaxIcon className="h-[18px] w-[18px]" />
                    MAX
                  </a>
                </div>

                <div className="mt-5 flex items-center gap-4 border-t border-white/10 pt-5">
                  <span className="shrink-0 rounded-2xl bg-white p-1.5 shadow-glass">
                    <Image
                      src="/images/max-qr.png"
                      alt="QR-код профиля мастера в MAX"
                      width={84}
                      height={84}
                      className="h-[84px] w-[84px]"
                    />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-white">MAX — отсканируйте QR-код</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/65">
                      Наведите камеру телефона на код, чтобы открыть чат со мной в MAX.
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-white/60">{FREE_NOTE}</p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <LeadForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
