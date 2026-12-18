"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CURRENCY_COOKIE,
  currencySymbol,
  detectBrowserCurrency,
  formatPrice,
  type Currency,
} from "@/app/lib/currency";

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amount: number) => string;
  currencySymbol: string;
  detectedCountry: string | null;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({
  children,
  initialCurrency = null,
  detectedCountry = null,
}: {
  children: ReactNode;
  initialCurrency?: Currency | null;
  detectedCountry?: string | null;
}) {
  const [currency, setCurrencyState] = useState<Currency>(initialCurrency ?? "USD");

  useEffect(() => {
    if (initialCurrency) return;
    const timer = window.setTimeout(() => {
      setCurrencyState(detectBrowserCurrency());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialCurrency]);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    document.cookie = `${CURRENCY_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      setCurrency,
      formatPrice: (amount: number) => formatPrice(amount, currency),
      currencySymbol: currencySymbol(currency),
      detectedCountry,
    }),
    [currency, setCurrency, detectedCountry],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside a CurrencyProvider");
  return ctx;
}
