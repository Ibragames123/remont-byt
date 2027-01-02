import Link from "next/link";
import { ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { CONTACT, whatsappLink } from "@/lib/constants";

export function MobileCTA() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_30px_-18px_rgba(5,10,24,0.45)] backdrop-blur-md lg:hidden">
      <div className="flex items-center gap-1.5">
        <a
          href={CONTACT.phoneHref}
          className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-ink px-1.5 text-[13px] font-bold text-white transition-transform active:scale-[0.98]"
          aria-label={`Позвонить: ${CONTACT.phoneDisplay}`}
        >
          <Phone className="h-4 w-4 shrink-0 text-brand" />
          <span>Позвонить</span>
        </a>
        <a
          href={whatsappLink("Здравствуйте! Нужна помощь с бытовой техникой в Ставрополе и Михайловске.")}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-1.5 text-[13px] font-bold text-[#0B2E1B] transition-transform active:scale-[0.98]"
          aria-label="Написать в WhatsApp"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/#zayavka"
          className="flex h-12 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-[#EE743C] to-[#F0763A] px-1.5 text-[13px] font-bold text-[#231006] transition-transform active:scale-[0.98]"
          aria-label="Оставить заявку"
        >
          <span>Заявка</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
