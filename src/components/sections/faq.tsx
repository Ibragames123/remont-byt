"use client";

import { MessageCircle, Phone, Send } from "lucide-react";
import { CONTACT, FAQ, FREE_NOTE, whatsappLink } from "@/lib/constants";
import { MaxIcon } from "@/components/icons/max-icon";
import { Reveal } from "@/components/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Faq() {
  return (
    <section
      id="faq"
      className="relative scroll-mt-20 border-t border-border/70 bg-muted/40 py-16 sm:py-24"
    >
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <p className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-xs font-extrabold uppercase tracking-[0.16em] text-transparent dark:from-cyan-300 dark:to-violet-300 sm:text-[13px]">
                Частые вопросы
              </p>
              <h2 className="mt-3 text-balance text-[28px] font-extrabold leading-[1.18] tracking-[-0.02em] text-foreground sm:text-4xl">
                Всё, что обычно спрашивают
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Если не нашли ответ — просто позвоните или напишите. Отвечу сам, без
                автоответчика и переадресации.
              </p>

              <div className="mt-7 flex flex-col gap-3">
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white shadow-card transition-all hover:bg-ink-soft"
                >
                  <Phone className="h-4 w-4 text-brand" />
                  {CONTACT.phoneDisplay}
                </a>
                <div className="flex gap-3">
                  <a
                    href={whatsappLink("Здравствуйте! У меня вопрос по ремонту техники.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-2 text-[13px] font-bold text-foreground shadow-card sm:px-3 sm:text-sm transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    WhatsApp
                  </a>
                  <a
                    href={CONTACT.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-2 text-[13px] font-bold text-foreground shadow-card sm:px-3 sm:text-sm transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    <Send className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    Telegram
                  </a>
                  <a
                    href={CONTACT.maxProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Написать в MAX"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-2 text-[13px] font-bold text-foreground shadow-card transition-colors hover:border-brand/40 hover:text-brand sm:px-3 sm:text-sm"
                  >
                    <MaxIcon className="h-[18px] w-[18px] shrink-0" />
                    MAX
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
