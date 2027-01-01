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
    "Ремонт бытовой техники на дому в Ставрополе — мастер приедет в день обращения",
  description:
    "Частный мастер по ремонту стиральных машин, холодильников, посудомоечных и встраиваемой техники в Ставрополе. 8 лет опыта, диагностика бесплатно, гарантия 3 месяца, выезд в день обращения.",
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
      "Ремонт бытовой техники на дому в Ставрополе — мастер приедет в день обращения",
    description:
      "8 лет опыта · Гарантия 3 месяцев · Диагностика бесплатно. Ремонт при вас, цена известна до начала работ.",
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
        "Частный мастер по ремонту бытовой техники на дому в Ставрополе. Диагностика бесплатно, гарантия 3 месяца, выезд в день обращения.",
      telephone: CONTACT.phoneDisplay,
      image: `${SITE_URL}/images/master-hero.jpg`,
      url: SITE_URL,
      priceRange: "₽₽",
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
      provider: { "@id": `${SITE_URL}/#business` },
      areaServed: {
        "@type": "City",
        name: CONTACT.city,
      },
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "RUB",
        lowPrice: "1500",
        offerCount: SERVICES.length,
        availability: "https://schema.org/InStock",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Виды ремонта бытовой техники",
        itemListElement: SERVICES.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: `Ремонт: ${service.title}`,
          },
          priceCurrency: "RUB",
          price: service.priceFrom.replace(/[^\d]/g, ""),
          description: `Стоимость от ${service.priceFrom}, диагностика бесплатно`,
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
