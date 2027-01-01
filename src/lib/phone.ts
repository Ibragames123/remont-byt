/** Форматирование и проверка российского номера: +7 (XXX) XXX-XX-XX */

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function normalizeRussianPhone(value: string): string {
  let digits = digitsOnly(value);
  if (digits.length === 0) return "";
  if (digits[0] === "7" || digits[0] === "8") {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function formatRussianPhone(value: string): string {
  const d = normalizeRussianPhone(value);
  if (!d) return "";

  let out = "+7";
  if (d.length > 0) out += ` (${d.slice(0, 3)}`;
  if (d.length >= 3) out += ")";
  if (d.length > 3) out += ` ${d.slice(3, 6)}`;
  if (d.length > 6) out += `-${d.slice(6, 8)}`;
  if (d.length > 8) out += `-${d.slice(8, 10)}`;
  return out;
}

export function isPhoneComplete(value: string): boolean {
  return normalizeRussianPhone(value).length === 10;
}
