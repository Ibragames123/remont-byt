"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CheckCircle2, ChevronDown, Loader2, Phone } from "lucide-react";
import { CONTACT, EQUIPMENT_OPTIONS, FREE_NOTE } from "@/lib/constants";
import { formatRussianPhone } from "@/lib/phone";
import { leadSchema, type LeadFormValues } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trackMetrikaGoal } from "@/components/yandex-metrika";

export function LeadForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const serverErrorRef = useRef<HTMLParagraphElement>(null);

  // На телефоне ошибка отправки может оказаться под клавиатурой / за пределами экрана —
  // мягко прокручиваем её в видимую область.
  useEffect(() => {
    if (serverError) {
      serverErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [serverError]);
  const [submitted, setSubmitted] = useState(false);
  const [leadNumber, setLeadNumber] = useState<number | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      phone: "",
      equipment: "",
      problem: "",
      consent: false,
    },
  });

  const onSubmit = async (values: LeadFormValues) => {
    setServerError(null);
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok && data.fieldErrors) {
        Object.entries(data.fieldErrors).forEach(([field, messages]) => {
          const message = Array.isArray(messages) ? messages[0] : undefined;
          if (message) {
            setError(field as keyof LeadFormValues, { message });
          }
        });
        setServerError(data.error ?? "Проверьте поля формы и попробуйте ещё раз.");
        return;
      }

      if (!response.ok) {
        setServerError(data.error ?? "Не удалось отправить заявку. Попробуйте позвонить.");
        return;
      }

      // Сервер отправил заявку в Telegram-бота и присвоил ей порядковый номер
      if (typeof data?.number === "number") setLeadNumber(data.number);
      trackMetrikaGoal("lead_submit");
      setSubmitted(true);
    } catch {
      setServerError("Проверьте подключение к интернету или позвоните мастеру напрямую.");
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl bg-card p-7 text-center shadow-lift ring-1 ring-border/60 sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 className="h-9 w-9" strokeWidth={1.8} />
        </span>
        <h3 className="mt-5 text-2xl font-extrabold text-foreground">Заявка принята</h3>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
          Спасибо! Перезвоню в течение 15 минут, чтобы уточнить адрес и удобное время
          бесплатного выезда и диагностики.
        </p>
        {leadNumber !== null && (
          <p className="mt-4 text-sm font-bold text-foreground">
            Номер вашей заявки: <span className="text-brand">№{leadNumber}</span>
          </p>
        )}
        <Button asChild variant="outline" className="mt-6">
          <a href={CONTACT.phoneHref}>
            <Phone className="h-4 w-4 text-brand" />
            Позвонить сейчас: {CONTACT.phoneDisplay}
          </a>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-3xl bg-card p-6 shadow-lift ring-1 ring-border/60 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="lead-name">Ваше имя</Label>
          <Input
            id="lead-name"
            placeholder="Например, Анна"
            autoComplete="name"
            className="mt-2"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "lead-name-error" : undefined}
            {...register("name")}
          />
          {errors.name && (
            <p id="lead-name-error" role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="lead-phone">Телефон</Label>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <Input
                id="lead-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+7 (___) ___-__-__"
                className="mt-2"
                value={field.value}
                onChange={(e) => field.onChange(formatRussianPhone(e.target.value))}
                onBlur={field.onBlur}
                ref={field.ref}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "lead-phone-error" : undefined}
              />
            )}
          />
          {errors.phone && (
            <p id="lead-phone-error" role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <Label htmlFor="lead-equipment">Тип техники</Label>
        <div className="relative mt-2">
          <select
            id="lead-equipment"
            className="h-12 w-full appearance-none rounded-xl border border-input bg-background px-4 py-2 pr-11 text-base text-foreground shadow-sm transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/20"
            aria-invalid={Boolean(errors.equipment)}
            aria-describedby={errors.equipment ? "lead-equipment-error" : undefined}
            {...register("equipment")}
          >
            <option value="" disabled>
              Выберите технику
            </option>
            {EQUIPMENT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {errors.equipment && (
          <p id="lead-equipment-error" role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {errors.equipment.message}
          </p>
        )}
      </div>

      <div className="mt-4">
        <Label htmlFor="lead-problem">
          Что случилось? <span className="font-medium text-muted-foreground">(необязательно)</span>
        </Label>
        <Textarea
          id="lead-problem"
          placeholder="Например: не сливает воду, на дисплее ошибка E3"
          className="mt-2"
          aria-invalid={Boolean(errors.problem)}
          {...register("problem")}
        />
        {errors.problem && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {errors.problem.message}
          </p>
        )}
      </div>

      <label htmlFor="lead-consent" className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
        <input
          id="lead-consent"
          type="checkbox"
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-brand focus-visible:ring-2 focus-visible:ring-brand"
          aria-invalid={Boolean(errors.consent)}
          {...register("consent")}
        />
        <span>
          Согласен(на) на обработку персональных данных в соответствии с{" "}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground underline underline-offset-2 hover:text-brand">
            политикой конфиденциальности
          </Link>
        </span>
      </label>
      {errors.consent && (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
          {errors.consent.message}
        </p>
      )}

      {serverError && (
        <p
          ref={serverErrorRef}
          role="alert"
          className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
        >
          {serverError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-5 w-full">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Отправляю...
          </>
        ) : (
          <>
            <Check className="h-4 w-4" />
            Вызвать мастера бесплатно
          </>
        )}
      </Button>
      <p className="mt-3 text-center text-xs font-semibold leading-relaxed text-foreground/80">
        Выезд и диагностика — 0 ₽. Стоимость ремонта мастер назовёт после осмотра.
      </p>
      <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
        {FREE_NOTE}
      </p>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        Без спама и звонков от посредников · перезвоню только я
      </p>
    </form>
  );
}
