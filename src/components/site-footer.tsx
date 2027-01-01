import Link from "next/link";
import Image from "next/image";
import { MapPin, MessageCircle, Phone, Send, Wrench } from "lucide-react";
import { CONTACT, FREE_NOTE, whatsappLink } from "@/lib/constants";
import { MaxIcon } from "@/components/icons/max-icon";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#05080F] pb-28 pt-10 text-white/75 lg:pb-10 lg:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-1/4 h-[240px] w-[420px] rounded-full bg-violet-600/15 blur-[100px]"
      />
      <div className="container relative">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand">
                <Wrench className="h-[18px] w-[18px]" strokeWidth={2.4} />
              </span>
              <span className="text-base font-extrabold text-white">Мастер на дому</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed">
              Ремонт стиральных машин, холодильников, посудомоечных и встраиваемой
              техники на дому в Ставрополе и Михайловске.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-extrabold text-white">Контакты</h2>
            <a
              href={CONTACT.phoneHref}
              className="mt-3 inline-flex items-center gap-2 text-base font-extrabold text-white transition-colors hover:text-brand"
            >
              <Phone className="h-4 w-4 text-brand" />
              {CONTACT.phoneDisplay}
            </a>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={whatsappLink("Здравствуйте! Нужна помощь с бытовой техникой.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                WhatsApp
              </a>
              <a
                href={CONTACT.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                <Send className="h-3.5 w-3.5 text-sky-400" />
                Telegram
              </a>
              <a
                href={CONTACT.maxProfile}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Написать в MAX"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/20"
              >
                <MaxIcon className="h-4 w-4" />
                MAX
              </a>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="shrink-0 rounded-xl bg-white p-1">
                <Image
                  src="/images/max-qr.png"
                  alt="QR-код профиля мастера в MAX"
                  width={64}
                  height={64}
                  className="h-16 w-16"
                />
              </span>
              <p className="text-xs leading-relaxed">
                Отсканируйте QR-код камерой телефона, чтобы написать мне в MAX
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-extrabold text-white">Где и когда работаю</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{CONTACT.city} и ближайшие населённые пункты</span>
              </li>
              <li>{CONTACT.hours}</li>
              <li>{CONTACT.scheduleNote}</li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-extrabold text-white">Информация</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>Опыт: 8 лет</li>
              <li>Гарантия на работы: 3 месяца</li>
              <li>Оплата: наличные / перевод, после ремонта</li>
              <li>{CONTACT.legal}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 text-xs leading-relaxed text-white/85 sm:text-[13px]">
          {FREE_NOTE}
        </div>

        <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Ремонт бытовой техники на дому, Ставрополь и Михайловск</p>
          <Link href="/privacy" className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-white">
            Политика конфиденциальности
          </Link>
        </div>
      </div>
    </footer>
  );
}
