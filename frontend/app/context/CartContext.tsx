"use client";

import {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  type ReactNode,
} from "react";
import type { CartItem } from "@/app/types/Cart";
import type { Currency } from "@/app/lib/currency";

export type CartCurrencyTotal = {
  currency: Currency;
  total: number;
  originalTotal: number;
  count: number;
};

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  isInCart: (id: string) => boolean;
  totalItems: number;
  totalPrice: number;
  totalOriginalPrice: number;
  totalsByCurrency: CartCurrencyTotal[];
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CART_STORAGE_KEY = "aym-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted cart after mount
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore malformed cart data
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage may be unavailable; cart still works in memory
    }
  }, [items, hydrated]);

  const addToCart = (item: CartItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id)) return prev; 
      return [...prev, item];
    });
    setIsOpen(true); 
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);
  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const toggleCart = () => setIsOpen((v) => !v);
  const isInCart = (id: string) => items.some((i) => i.id === id);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const totalItems = items.length;
  const totalPrice = useMemo(
    () => items.reduce((sum, i) => sum + i.price, 0),
    [items],
  );
  const totalOriginalPrice = useMemo(
    () => items.reduce((sum, i) => sum + (i.originalPrice ?? i.price), 0),
    [items],
  );
  const totalsByCurrency = useMemo<CartCurrencyTotal[]>(() => {
    const totals = new Map<Currency, CartCurrencyTotal>();
    for (const item of items) {
      const currency = item.currency ?? "INR";
      const current = totals.get(currency) ?? {
        currency,
        total: 0,
        originalTotal: 0,
        count: 0,
      };
      current.total += item.price;
      current.originalTotal += item.originalPrice ?? item.price;
      current.count += 1;
      totals.set(currency, current);
    }
    return [...totals.values()];
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        addToCart,
        removeFromCart,
        clearCart,
        openCart,
        closeCart,
        toggleCart,
        isInCart,
        totalItems,
        totalPrice,
        totalOriginalPrice,
        totalsByCurrency,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
