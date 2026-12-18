import type { Currency } from "@/app/lib/currency";

export interface CartItem {
  id: string;
  title: string;
  instructor: string;
  price: number;
  originalPrice?: number;
  thumbnail?: string;
  currency?: Currency;
  accommodationType?: "dormitory" | "shared" | "private" | "luxury" | "course-only";
  accommodationLabel?: string;
  batchId?: string;
  batchLabel?: string;
  paymentMode?: "full" | "deposit";
}
