export type Currency = "INR" | "USD";

export const CURRENCY_COOKIE = "aym_currency";

export const isCurrency = (value: unknown): value is Currency =>
  value === "INR" || value === "USD";

export const currencyForCountry = (
  country: string | null | undefined,
): Currency | null => {
  const code = country?.trim().toUpperCase();
  if (!code || code === "XX" || code === "T1") return null;
  return code === "IN" ? "INR" : "USD";
};

export const currencySymbol = (currency: Currency) =>
  currency === "USD" ? "$" : "₹";

export const formatPrice = (amount: number, currency: Currency = "INR") =>
  `${currencySymbol(currency)}${amount.toLocaleString(
    currency === "INR" ? "en-IN" : "en-US",
  )}`;

export const detectBrowserCurrency = (): Currency => {
  if (typeof window === "undefined") return "USD";

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const locales = [navigator.language, ...(navigator.languages || [])];
  const looksIndian =
    timeZone === "Asia/Kolkata" ||
    timeZone === "Asia/Calcutta" ||
    locales.some((locale) => locale?.toLowerCase().endsWith("-in"));

  return looksIndian ? "INR" : "USD";
};
