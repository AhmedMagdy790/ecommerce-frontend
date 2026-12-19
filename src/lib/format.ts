// src/utils/format.ts
export type SupportedLocale = "ar-EG" | "en-US";

export function resolveLocale(lang?: string | null): SupportedLocale {
  if (!lang) return "en-US";
  return lang.toLowerCase().startsWith("ar") ? "ar-EG" : "en-US";
}

export function formatDate(
  value: string | Date | null | undefined,
  langOrLocale?: string | null,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  },
  fallback = "—",
): string {
  if (!value) return fallback;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : fallback;
  }

  const locale = resolveLocale(langOrLocale);
  return new Intl.DateTimeFormat(locale, options).format(date);
}

export function formatDateTime(
  value: string | Date | null | undefined,
  langOrLocale?: string | null,
  fallback = "—",
): string {
  return formatDate(
    value,
    langOrLocale,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
    fallback,
  );
}

export function formatAmount(
  amount: number | string | null | undefined,
  langOrLocale?: string | null,
  options: Intl.NumberFormatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  },
  fallback = "—",
): string {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (numeric === null || numeric === undefined || Number.isNaN(numeric)) {
    return fallback;
  }

  const locale = resolveLocale(langOrLocale);
  return new Intl.NumberFormat(locale, options).format(numeric);
}

export function formatCurrency(
  amount: number | string | null | undefined,
  currency = "EGP",
  langOrLocale?: string | null,
  options: Intl.NumberFormatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  },
): string {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (numeric === null || numeric === undefined || Number.isNaN(numeric)) {
    return `— ${currency}`;
  }

  const locale = resolveLocale(langOrLocale);
  const safeCurrency = (currency || "EGP").toUpperCase();

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: safeCurrency,
      ...options,
    }).format(numeric);
  } catch {
    return `${formatAmount(numeric, locale, options)} ${safeCurrency}`;
  }
}