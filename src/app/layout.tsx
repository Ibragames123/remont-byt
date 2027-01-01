import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { CONTACT, SERVICES } from "@/lib/constants";
import { SmoothScroll } from "@/components/smooth-scroll";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileCTA } from "@/components/mobile-cta";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://remont-byt-stavropol.ru";
const SITE_NAME = "Ремонт бытовой техники на дому в Ставрополе";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "Ремонт бытовой техники на дому в Ставрополь — выезд и диагностика бесплатно",
  description:
    "Частный мастер по ремонту стиральных машин, холодильников, посудомоечных и встраиваемой техники в Ставрополе. 8 лет опыта, бесплатный выезд и диагностика, гарантия 3 месяца. Стоимость ремонта — после осмотра.",
  keywords: [
    "ремонт бытовой техники Ставрополь",
    "ремонт стиральных машин Ставрополь",
    "ремонт холодильников Ставрополь",
    "ремонт посудомоечных машин Ставрополь",
    "мастер на дому Ставрополь",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title:
      "Ремонт бытовой техники на дому в Ставрополь — выезд и диагностика бесплатно",
    description:
      "8 лет опыта · Гарантия 3 месяцев · Мастер приедет в день обращения. Выезд и диагностика — 0 ₽, стоимость ремонта после осмотра.",
    images: [
      {
        url: "/images/master-hero.jpg",
        width: 720,
        height: 1280,
        alt: "Мастер за ремонтом стиральной машины на дому",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0C1728",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
      description:
        "Частный мастер по ремонту бытовой техники на дому в Ставрополе. Выезд и диагностика бесплатны, гарантия 3 месяца, мастер приедет в день обращения. Стоимость ремонта определяется после осмотра.",
      telephone: CONTACT.phoneDisplay,
      image: `${SITE_URL}/images/master-hero.jpg`,
      url: SITE_URL,
      address: {
        "@type": "PostalAddress",
        addressLocality: CONTACT.city,
        addressRegion: "Ставропольский край",
        addressCountry: "RU",
      },
      areaServed: {
        "@type": "City",
        name: CONTACT.city,
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "22:00",
      },
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "Ремонт бытовой техники на дому",
      serviceType: "Ремонт бытовой техники",
      description:
        "Выезд и диагностика бесплатны (0 ₽). Стоимость ремонта определяется после осмотра и согласуется с клиентом до начала работ.",
      provider: { "@id": `${SITE_URL}/#business` },
      areaServed: {
        "@type": "City",
        name: CONTACT.city,
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Виды ремонта бытовой техники",
        itemListElement: SERVICES.map((service) => ({
          "@type": "Service",
          name: `Ремонт: ${service.title}`,
          description:
            "Выезд и диагностика бесплатны; стоимость ремонта определяется после осмотра",
          provider: { "@id": `${SITE_URL}/#business` },
        })),
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body className="font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SmoothScroll />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Перейти к содержимому
        </a>
        <SiteHeader />
        <main id="main" className="pb-[72px] lg:pb-0">
          {children}
        </main>
        <SiteFooter />
        <MobileCTA />
      </body>
    </html>
  );
}
