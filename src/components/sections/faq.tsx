"use client";

import { MessageCircle, Phone, Send } from "lucide-react";
import { CONTACT, FAQ, FREE_NOTE, whatsappLink } from "@/lib/constants";
import { Reveal } from "@/components/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border/70 bg-white py-16 sm:py-24">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand sm:text-[13px]">
                Частые вопросы
              </p>
              <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-ink sm:text-4xl">
                Всё, что обычно спрашивают
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Если не нашли ответ — просто позвоните или напишите. Отвечу сам, без
                автоответчика и переадресации.
              </p>

              <div className="mt-7 flex flex-col gap-3">
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white transition-colors hover:bg-ink-soft"
                >
                  <Phone className="h-4 w-4 text-brand" />
                  {CONTACT.phoneDisplay}
                </a>
                <div className="flex gap-3">
                  <a
                    href={whatsappLink("Здравствуйте! У меня вопрос по ремонту техники.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-3 text-sm font-bold text-ink transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    WhatsApp
                  </a>
                  <a
                    href={CONTACT.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-3 text-sm font-bold text-ink transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <Send className="h-4 w-4 text-sky-600" />
                    Telegram
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <Accordion type="single" collapsible defaultValue="item-0" className="space-y-3">
              {FAQ.map((item, index) => (
                <AccordionItem key={item.q} value={`item-${index}`}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionContent>{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
              {FREE_NOTE}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
