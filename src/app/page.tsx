import { Hero } from "@/components/sections/hero";
import { Trust } from "@/components/sections/trust";
import { Services } from "@/components/sections/services";
import { NoPrices } from "@/components/sections/no-prices";
import { Process } from "@/components/sections/process";
import { Reviews } from "@/components/sections/reviews";
import { Faq } from "@/components/sections/faq";
import { CtaForm } from "@/components/sections/cta-form";

// Главная рендерится на каждый запрос: отзывы читаются из data/reviews.json на сервере
export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Trust />
      <Services />
      <NoPrices />
      <Process />
      <Reviews />
      <Faq />
      <CtaForm />
    </>
  );
}
