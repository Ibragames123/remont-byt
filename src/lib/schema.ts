import { z } from "zod";
import { isPhoneComplete } from "@/lib/phone";

export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Напишите имя (минимум 2 буквы)")
    .max(60, "Имя слишком длинное"),
  phone: z
    .string()
    .refine(isPhoneComplete, "Введите номер полностью: +7 (___) ___-__-__"),
  equipment: z
    .string()
    .min(1, "Выберите тип техники")
    .max(80, "Слишком длинное значение"),
  problem: z.string().trim().max(600, "Опишите короче — до 600 символов").optional(),
  consent: z.boolean().refine((value) => value === true, {
    message: "Нужно согласие на обработку данных",
  }),
});

export type LeadFormValues = z.infer<typeof leadSchema>;
