import Image from "next/image";
import { ArrowDownRight, Check, Clock3, MessageCircle, Phone, Send, ShieldCheck } from "lucide-react";
import { CONTACT, whatsappLink } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-ink-deep pb-14 pt-10 text-white sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-20"
    >
      {/* Мягкий свет и сетка на фоне */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-60 left-1/4 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="container relative">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-extrabold text-emerald-200 sm:text-[13px]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              Выезд и диагностика — 0 ₽
            </div>

            <h1 className="text-balance text-[30px] font-extrabold leading-[1.16] tracking-[-0.025em] sm:text-[42px] lg:text-[50px] xl:text-[54px]">
              Ремонт бытовой техники на дому в Ставрополь —{" "}
              <span className="text-brand">выезд и диагностика бесплатно</span>
            </h1>

            <p className="mt-5 text-[15px] font-semibold text-white/85 sm:mt-6 sm:text-lg">
              8 лет опыта · Гарантия 3 месяцев · Мастер приедет в день обращения
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href={CONTACT.phoneHref}>
                  <Phone className="h-[18px] w-[18px]" />
                  Вызвать мастера бесплатно
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full border-white/25 bg-white/[0.07] text-white hover:border-white/40 hover:bg-white/15 sm:w-auto"
              >
                <a
                  href={whatsappLink("Здравствуйте! Сломалась бытовая техника, нужен мастер в Ставрополе.")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-[18px] w-[18px] text-[#4ADE80]" />
                  WhatsApp
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full border-white/25 bg-white/[0.07] text-white hover:border-white/40 hover:bg-white/15 sm:w-auto"
              >
                <a href={CONTACT.telegram} target="_blank" rel="noopener noreferrer">
                  <Send className="h-[17px] w-[17px] text-sky-400" />
                  Telegram
                </a>
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/70 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand" />
                Оставьте заявку — перезвоню за 15 минут
              </span>
              <a
                href="#zayavka"
                className="inline-flex items-center gap-1 font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:text-brand"
              >
                Описать проблему
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[480px] lg:max-w-none">
            <div className="relative aspect-[4/4.6] overflow-hidden rounded-[28px] border border-white/15 bg-ink shadow-[0_30px_70px_-30px_rgba(0,0,0,0.7)] sm:aspect-[4/4.2] lg:aspect-[4/4.7]">
              <Image
                src="/images/master-hero.jpg"
                alt="Мастер по ремонту бытовой техники проверяет стиральную машину мультиметром в квартире клиента"
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 42vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink-deep/70 via-transparent to-transparent"
              />
            </div>

            {/* Плавающая карточка с ключевым обещанием */}
            <div className="absolute -bottom-5 left-3 right-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-white p-4 text-ink shadow-lift sm:-left-6 sm:right-auto sm:max-w-[300px] lg:-bottom-7 lg:-left-8">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
                <Clock3 className="h-5 w-5" strokeWidth={2.3} />
              </span>
              <div className="leading-snug">
                <p className="text-sm font-extrabold">Выезд и диагностика — 0 ₽</p>
                <p className="text-xs text-muted-foreground">
                  Стоимость ремонта — только после осмотра
                </p>
              </div>
            </div>

            {/* Бейдж гарантии */}
            <div className="absolute right-3 top-3 hidden items-center gap-2 rounded-xl border border-white/20 bg-ink-deep/80 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md sm:inline-flex">
              <ShieldCheck className="h-4 w-4 text-brand" />
              Гарантия 3 месяца
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
