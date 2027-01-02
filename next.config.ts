import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
// В dev-режиме React использует eval() для отладки (ошибки без этого CSP блокирует) —
// в production eval не нужен, поэтому 'unsafe-eval' добавляем только для разработки.
// mc.yandex.ru нужен Яндекс Метрике (tag.js и отправка событий).
const scriptSrc = isDev
  ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://mc.yandex.ru"
  : "script-src 'self' 'unsafe-inline' https://mc.yandex.ru";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    // script-src/style-src с 'unsafe-inline': нужны инлайн-скрипту темы и рантайму Next.js.
    // 'unsafe-eval' — только в dev (см. scriptSrc выше). Остальное закрыто:
    // без внешних скриптов/фреймов, формы только на свой домен.
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      scriptSrc,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://mc.yandex.ru",
      "font-src 'self' data:",
      "connect-src 'self' ws: wss: https://mc.yandex.ru",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
