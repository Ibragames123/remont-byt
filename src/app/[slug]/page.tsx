import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, ChevronRight, MessageCircle, Phone } from "lucide-react";
import { CONTACT, FREE_NOTE, PROCESS_STEPS, SERVICES, whatsappLink } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { MaxIcon } from "@/components/icons/max-icon";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://remont-byt-stavropol.ru";

function getService(slug: string) {
  return SERVICES.find((service) => service.slug === slug);
}

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};

  return {
    title: service.seoTitle,
    description: service.seoDescription,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      url: `/${slug}`,
      title: service.seoTitle,
      description: service.seoDescription,
      images: [
        {
          url: service.image,
          width: 1248,
          height: 832,
          alt: service.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: service.seoTitle,
      description: service.seoDescription,
      images: [service.image],
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const others = SERVICES.filter((item) => item.slug !== slug);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: service.pageTitle,
            item: `${SITE_URL}/${slug}`,
          },
        ],
      },
      {
        "@type": "Service",
        name: service.pageTitle,
        serviceType: `Ремонт: ${service.title}`,
        description: service.seoDescription,
        url: `${SITE_URL}/${slug}`,
        provider: { "@id": `${SITE_URL}/#business` },
        areaServed: [
          { "@type": "City", name: "Ставрополь" },
          { "@type": "City", name: "Михайловск" },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Шапка страницы услуги */}
      <section className="relative overflow-hidden py-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-0 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-[52px] sm:blur-[110px]"
        />
        <div className="container relative">
          <nav aria-label="Хлебные крошки">
            <ol className="flex flex-wrap items-center gap-1 text-sm font-medium text-muted-foreground">
              <li>
                <Link href="/" className="transition-colors hover:text-foreground">
                  Главная
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-4 w-4" />
              </li>
              <li aria-current="page" className="text-foreground">
                {service.title}
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-300 sm:text-[13px]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Выезд и диагностика — 0 ₽
          </span>

          <h1 className="mt-4 max-w-3xl text-balance text-[30px] font-extrabold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-5xl">
            {service.pageTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg">
            {service.description}
          </p>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            {service.lead}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/#zayavka">Вызвать мастера бесплатно</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <a href={CONTACT.phoneHref}>
                <Phone className="h-4 w-4 text-brand" />
                {CONTACT.phoneDisplay}
              </a>
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <Button asChild variant="ghost" size="sm" className="border border-border">
              <a
                href={whatsappLink("Здравствуйте! Нужен ремонт бытовой техники на дому.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4 text-green-500" />
                Написать в WhatsApp
              </a>
            </Button>
            <Button asChild variant="ghost" size="sm" className="border border-border">
              <a
                href={CONTACT.maxProfile}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Написать в MAX"
              >
                <MaxIcon className="h-[18px] w-[18px]" />
                Написать в MAX
              </a>
            </Button>
          </div>
          </div>

          <figure className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-cyan-500/10 blur-[40px] sm:blur-[80px]"
            />
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-glass ring-1 ring-white/10">
              <Image
                src={service.image}
                alt={service.imageAlt}
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
                priority
                fetchPriority="high"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent"
              />
            </div>
            <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-bold text-white ring-1 ring-white/20 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Выезд в день обращения · гарантия 3 месяца
            </figcaption>
          </figure>
          </div>
        </div>
      </section>

      {/* Частые поломки */}
      <section aria-label="Частые поломки" className="border-y border-border/70 bg-muted/40 py-12 sm:py-16">
        <div className="container">
          <h2 className="text-balance text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">
            С какими поломками работаю
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {service.breakdowns.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-5 shadow-card"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" strokeWidth={2.2} />
                <p className="text-[15px] font-semibold leading-relaxed text-foreground/90">
                  {item}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Не нашли свою проблему в списке? Опишите её по телефону или в заявке —
            на месте всё проверю и сразу скажу, что случилось и сколько стоит ремонт.
          </p>
        </div>
      </section>

      {/* Как проходит ремонт */}
      <section aria-label="Как проходит ремонт" className="py-12 sm:py-16">
        <div className="container">
          <h2 className="text-balance text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">
            Как проходит ремонт
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-border/80 bg-card p-5 shadow-card"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B2A47] to-ink-deep text-sm font-extrabold text-brand ring-1 ring-white/10">
                  {step.number}
                </span>
                <h3 className="mt-3 font-extrabold text-foreground">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-5">
            <p className="text-sm leading-relaxed text-foreground/85">{FREE_NOTE}</p>
          </div>
        </div>
      </section>

      {/* Вопросы */}
      <section aria-label="Частые вопросы" className="border-t border-border/70 bg-muted/40 py-12 sm:py-16">
        <div className="container">
          <h2 className="text-balance text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">
            Частые вопросы
          </h2>
          <div className="mt-6 grid gap-4">
            {service.faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-border/80 bg-card p-6 shadow-card"
              >
                <h3 className="font-extrabold text-foreground">{item.q}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Другие услуги */}
      <section aria-label="Другие услуги" className="py-12 sm:py-16">
        <div className="container">
          <h2 className="text-balance text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">
            Другие услуги
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {others.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-5 font-bold text-foreground shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift"
              >
                <span>{item.pageTitle.replace(" на дому в Ставрополе и Михайловске", "")}</span>
                <ArrowRight className="h-5 w-5 shrink-0 text-brand transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            ))}
          </div>

          <div className="relative mt-10 overflow-hidden rounded-3xl bg-ink-deep px-6 py-8 text-center text-white shadow-glass sm:px-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-[220px] w-[220px] rounded-full bg-cyan-500/25 blur-[40px] sm:blur-[80px]"
            />
            <h2 className="relative text-balance text-2xl font-extrabold sm:text-3xl">
              Техника сломалась? Опишите проблему — перезвоню за 15 минут
            </h2>
            <p className="relative mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Выезд и диагностика в Ставрополе и Михайловске бесплатны, стоимость
              ремонта называю после осмотра.
            </p>
            <div className="relative mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/#zayavka">Оставить заявку</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full border-white/25 bg-transparent text-white hover:bg-white/10 sm:w-auto"
              >
                <a href={CONTACT.phoneHref}>
                  <Phone className="h-4 w-4" />
                  {CONTACT.phoneDisplay}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
