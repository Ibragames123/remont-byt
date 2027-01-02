import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CONTACT } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Политика конфиденциальности — Ремонт бытовой техники в Ставрополе и Михайловске",
  description:
    "Как обрабатываются персональные данные при отправке заявки на ремонт бытовой техники в Ставрополе и Михайловске.",
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-[70vh] bg-background py-12 sm:py-20">
      <div className="container max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brand-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Политика конфиденциальности
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
          Я, частный мастер по ремонту бытовой техники в Ставрополе и Михайловске, уважаю ваше право
          на приватность. Ниже — просто и понятно, что происходит с данными, которые вы
          оставляете на этом сайте.
        </p>

        <div className="mt-8 space-y-6 rounded-3xl border border-border bg-card p-6 text-[15px] leading-relaxed text-foreground/80 shadow-card sm:p-9">
          <section>
            <h2 className="text-lg font-extrabold text-foreground">1. Какие данные я собираю</h2>
            <p className="mt-2">
              В форме заявки: имя, номер телефона, тип техники и — по желанию — описание
              поломки. В форме отзыва: имя для публикации, оценка, район или город,
              текст отзыва и — по желанию — номер телефона. Также фиксируется время
              отправки. Для статистики посещений сайт использует сервис Яндекс Метрика:
              он собирает технические данные визита (страницы, источник перехода,
              устройство) и записывает действия на странице (Вебвизор). Никаких других
              данных сайт не запрашивает.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-foreground">2. Зачем они нужны</h2>
            <p className="mt-2">
              Только для того, чтобы перезвонить вам, уточнить поломку, согласовать цену и
              время выезда мастера, а также вести обезличенную статистику посещений сайта.
              Отзыв публикуется на сайте только после вашей
              отдельной отметки о согласии и проверки мастером; телефон из формы
              отзыва не публикуется. Я не рассылаю рекламу и не передаю ваш номер третьим
              лицам или сервисным центрам.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-foreground">3. Хранение и защита</h2>
            <p className="mt-2">
              Данные заявки используются для её обработки и хранятся только до завершения
              общения по ней, если иное не требуется законодательством РФ. Опубликованный
              отзыв хранится на сайте до вашего обращения с просьбой удалить его.
              Доступ есть только у меня. Данные передаются по защищённому соединению.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-foreground">4. Ваши права</h2>
            <p className="mt-2">
              Вы можете уточнить, исправить или попросить удалить свои данные, а также
              отозвать согласие на их обработку — для этого достаточно написать мне или
              позвонить по номеру, указанному ниже.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-extrabold text-foreground">5. Контакты</h2>
            <p className="mt-2">
              {CONTACT.city}, телефон:{" "}
              <a href={CONTACT.phoneHref} className="font-bold text-brand hover:underline">
                {CONTACT.phoneDisplay}
              </a>
              . Обработку персональных данных
              осуществляет самозанятый (НПД) в соответствии с требованиями
              Федерального закона № 152-ФЗ «О персональных данных».
            </p>
          </section>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Документ размещён в информационных целях и не является публичной офертой.
        </p>
      </div>
    </div>
  );
}
