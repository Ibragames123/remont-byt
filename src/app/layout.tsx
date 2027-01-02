import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { CONTACT, FAQ, SERVICES } from "@/lib/constants";
import { SmoothScroll } from "@/components/smooth-scroll";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileCTA } from "@/components/mobile-cta";
import { SeasonalTheme } from "@/components/seasonal-theme";
import { YandexMetrika } from "@/components/yandex-metrika";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://remont-byt-stavropol.ru";
const METRIKA_COUNTER_ID = Number(process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID);
const HAS_METRIKA = Number.isFinite(METRIKA_COUNTER_ID) && METRIKA_COUNTER_ID > 0;
const SITE_NAME = "Ремонт бытовой техники на дому в Ставрополе и Михайловске";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "Ремонт бытовой техники на дому в Ставрополе и Михайловске — выезд и диагностика бесплатно",
  description:
    "Частный мастер по ремонту стиральных машин, холодильников, посудомоечных и встраиваемой техники в Ставрополе и Михайловске. 8 лет опыта, бесплатный выезд и диагностика, гарантия 3 месяца. Стоимость ремонта — после осмотра.",
  keywords: [
    "ремонт бытовой техники Ставрополь",
    "ремонт стиральных машин Ставрополь",
    "ремонт холодильников Ставрополь",
    "ремонт посудомоечных машин Ставрополь",
    "мастер на дому Ставрополь",
    "ремонт бытовой техники Михайловск",
    "мастер на дому Михайловск",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title:
      "Ремонт бытовой техники на дому в Ставрополе и Михайловске — выезд и диагностика бесплатно",
    description:
      "8 лет опыта · Гарантия 3 месяцев · Мастер приедет в день обращения. Выезд и диагностика — 0 ₽, стоимость ремонта после осмотра.",
    images: [
      {
        url: "/images/appliances-hero.jpg",
        width: 720,
        height: 1280,
        alt: "Современная бытовая техника: стиральная машина, холодильник, посудомоечная машина и духовой шкаф",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Ремонт бытовой техники на дому в Ставрополе и Михайловске — выезд и диагностика бесплатно",
    description:
      "8 лет опыта · Гарантия 3 месяцев · Мастер приедет в день обращения. Выезд и диагностика — 0 ₽, стоимость ремонта после осмотра.",
    images: ["/images/appliances-hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F6FB" },
    { media: "(prefers-color-scheme: dark)", color: "#060B16" },
  ],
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
        "Частный мастер по ремонту бытовой техники на дому в Ставрополе и Михайловске. Выезд и диагностика бесплатны, гарантия 3 месяца, мастер приедет в день обращения. Стоимость ремонта определяется после осмотра.",
      telephone: CONTACT.phoneDisplay,
      image: `${SITE_URL}/images/appliances-hero.jpg`,
      url: SITE_URL,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ставрополь",
        addressRegion: "Ставропольский край",
        addressCountry: "RU",
      },
      areaServed: [
        { "@type": "City", name: "Ставрополь" },
        { "@type": "City", name: "Михайловск" },
      ],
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
      "@type": "FAQPage",
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "Ремонт бытовой техники на дому",
      serviceType: "Ремонт бытовой техники",
      description:
        "Выезд и диагностика бесплатны (0 ₽). Стоимость ремонта определяется после осмотра и согласуется с клиентом до начала работ.",
      provider: { "@id": `${SITE_URL}/#business` },
      areaServed: [
        { "@type": "City", name: "Ставрополь" },
        { "@type": "City", name: "Михайловск" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Виды ремонта бытовой техники",
        itemListElement: SERVICES.map((service) => ({
          "@type": "Service",
          name: `Ремонт: ${service.title}`,
          url: `${SITE_URL}/${service.slug}`,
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
    <html lang="ru" className="dark" suppressHydrationWarning>
      <body className="font-sans">
        {HAS_METRIKA && (
          // Инлайн-скрипт Метрики первым в body серверной разметки: выполняется сразу
          // при парсинге страницы, ещё до гидратации (рекомендация Яндекса).
          // next/script с beforeInteractive в App Router в начальный HTML не выносится.
          <script
            id="yandex-metrika"
            dangerouslySetInnerHTML={{
              __html: `if(!location.pathname.startsWith('/admin')){(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_COUNTER_ID}','ym');ym(${METRIKA_COUNTER_ID},'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});}`,
            }}
          />
        )}
        {/* Тема по умолчанию — тёмная; скрипт до отрисовки применяет сохранённый выбор пользователя */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.remove('dark');}else{document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();",
          }}
        />
        <noscript>
          <style>{".anime-hidden{opacity:1 !important}"}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SmoothScroll />
        <YandexMetrika />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[#F0763A] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#231006]"
        >
          Перейти к содержимому
        </a>
        <SiteHeader />
        <main id="main" className="pb-[72px] lg:pb-0">
          {children}
        </main>
        <SiteFooter />
        <MobileCTA />
        <SeasonalTheme />
      </body>
    </html>
  );
}
