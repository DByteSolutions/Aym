"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, ArrowLeft, Loader2 } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { fetchMe } from "@/app/lib/roleAuth";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  createStripeIntent,
  confirmStripePayment,
  ApiError,
} from "@/app/lib/studentApi";
import { formatPrice, type Currency } from "@/app/lib/currency";
import type { CartItem } from "@/app/types/Cart";
import styles from "./checkout.module.css";

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme: { color: string };
  handler: (response: RazorpayPaymentResponse) => void | Promise<void>;
  modal: { ondismiss: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (response: { error?: { description?: string } }) => void,
  ) => void;
};

type StripePaymentElement = {
  mount: (element: HTMLElement) => void;
  destroy: () => void;
};

type StripeElementsInstance = {
  create: (type: "payment") => StripePaymentElement;
};

type StripeClient = {
  elements: (options: { clientSecret: string }) => StripeElementsInstance;
  confirmPayment: (options: {
    elements: StripeElementsInstance;
    confirmParams: { return_url: string };
    redirect: "if_required";
  }) => Promise<{ error?: { message?: string } }>;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
    Stripe?: (publishableKey: string) => StripeClient;
  }
}

type StripeSetup = {
  index: number;
  item: CartItem;
  clientSecret: string;
  publishableKey: string;
  paymentIntentId: string;
  amount: number;
};

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load payment gateway"));
    document.body.appendChild(script);
  });
}

function loadStripeScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Stripe) return resolve();
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Stripe"));
    document.body.appendChild(script);
  });
}

const itemCurrency = (item: CartItem): Currency => item.currency ?? "INR";

const PENDING_STRIPE_KEY = "aym_pending_stripe_payment";

type PendingStripePayment = {
  itemId: string;
  paymentIntentId: string;
};

const readPendingStripePayment = (): PendingStripePayment | null => {
  try {
    const raw = window.sessionStorage.getItem(PENDING_STRIPE_KEY);
    return raw ? (JSON.parse(raw) as PendingStripePayment) : null;
  } catch {
    return null;
  }
};

const clearPendingStripePayment = () => {
  try {
    window.sessionStorage.removeItem(PENDING_STRIPE_KEY);
  } catch {
    // sessionStorage may be unavailable
  }
};

const stripeReturnIntentId = () => {
  const params = new URLSearchParams(window.location.search);
  const intentId = params.get("payment_intent");
  if (intentId) return intentId;
  const clientSecret = params.get("payment_intent_client_secret");
  return clientSecret ? clientSecret.split("_secret_")[0] : null;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalsByCurrency, clearCart, removeFromCart } = useCart();
  const [authChecked, setAuthChecked] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [paidCount, setPaidCount] = useState(0);
  const [queueLength, setQueueLength] = useState(0);
  const [done, setDone] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [stripeSetup, setStripeSetup] = useState<StripeSetup | null>(null);
  const [stripeReady, setStripeReady] = useState(false);
  const [stripeConfirming, setStripeConfirming] = useState(false);
  const [confirmingReturn, setConfirmingReturn] = useState(false);

  const stripeMountRef = useRef<HTMLDivElement | null>(null);
  const stripeRefs = useRef<{
    stripe: StripeClient;
    elements: StripeElementsInstance;
    paymentElement: StripePaymentElement;
  } | null>(null);
  const queueRef = useRef<CartItem[]>([]);
  const itemsRef = useRef<CartItem[]>(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    let cancelled = false;

    const reconcileStripeReturn = async () => {
      const intentId = stripeReturnIntentId();
      if (!intentId) return;

      setConfirmingReturn(true);
      setError("");
      try {
        await confirmStripePayment(intentId);
        const pending = readPendingStripePayment();
        clearPendingStripePayment();
        if (pending?.paymentIntentId === intentId) {
          removeFromCart(pending.itemId);
        }
        const remaining = itemsRef.current.filter(
          (item) => item.id !== pending?.itemId,
        );
        window.history.replaceState({}, "", "/checkout");
        if (remaining.length === 0) {
          setDone(true);
          setPaying(false);
        }
      } catch (e) {
        setError(
          e instanceof ApiError || e instanceof Error
            ? e.message
            : "Payment confirmation failed. Please try again.",
        );
      } finally {
        setConfirmingReturn(false);
      }
    };

    fetchMe()
      .then((u) => {
        if (cancelled) return;
        if (!u) {
          router.replace("/auth/login");
          return;
        }
        setAuthChecked(true);
        void reconcileStripeReturn();
      })
      .catch(() => {
        if (!cancelled) router.replace("/auth/login");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const hasUsdItems = items.some((item) => itemCurrency(item) === "USD");
  const hasInrItems = items.some((item) => itemCurrency(item) === "INR");

  const payWithRazorpay = async (item: CartItem) => {
    const order = await createRazorpayOrder({
      courseId: item.id,
      paymentMode: item.paymentMode,
      accommodationType: item.accommodationType,
      batchId: item.batchId,
    });
    if (!order?.orderId || !order.keyId) {
      throw new Error("Payment gateway is not configured yet");
    }
    await loadRazorpayScript();
    return new Promise<void>((resolve, reject) => {
      const rzp = new window.Razorpay!({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "AYM Yoga School",
        description: "Course purchase",
        order_id: order.orderId,
        theme: { color: "#2f5d50" },
        handler: async (response: RazorpayPaymentResponse) => {
          try {
            await verifyRazorpayPayment({
              courseId: item.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            resolve();
          } catch (e) {
            reject(e);
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment cancelled")),
        },
      });
      rzp.on("payment.failed", (resp) => {
        reject(new Error(resp?.error?.description || "Payment failed"));
      });
      rzp.open();
    });
  };

  const prepareStripePayment = async (index: number, item: CartItem) => {
    setStripeSetup(null);
    setStripeReady(false);
    const intent = await createStripeIntent({
      courseId: item.id,
      paymentMode: item.paymentMode,
      accommodationType: item.accommodationType,
      batchId: item.batchId,
    });
    if (!intent?.clientSecret || !intent?.publishableKey || !intent?.paymentIntentId) {
      throw new Error("Stripe is not configured yet");
    }
    setStripeSetup({
      index,
      item,
      clientSecret: intent.clientSecret,
      publishableKey: intent.publishableKey,
      paymentIntentId: intent.paymentIntentId,
      amount: intent.pricingSnapshot?.amountCharged ?? item.price,
    });
  };

  const processQueue = async (index: number): Promise<void> => {
    const queue = queueRef.current;
    if (index >= queue.length) {
      clearCart();
      setDone(true);
      setPaying(false);
      setCurrentIndex(null);
      setStripeSetup(null);
      return;
    }

    const item = queue[index];
    if (!item) {
      await processQueue(index + 1);
      return;
    }

    setCurrentIndex(index);
    if (itemCurrency(item) === "USD") {
      await prepareStripePayment(index, item);
      return;
    }

    await payWithRazorpay(item);
    removeFromCart(item.id);
    setPaidCount((count) => count + 1);
    await processQueue(index + 1);
  };

  const handlePay = async () => {
    if (paying || items.length === 0) return;
    setPaying(true);
    setError("");
    setPaidCount(0);
    setQueueLength(items.length);
    setDone(false);
    setCurrentIndex(null);
    setStripeSetup(null);
    queueRef.current = items;
    try {
      await processQueue(0);
    } catch (e) {
      setError(
        e instanceof ApiError || e instanceof Error
          ? e.message
          : "Payment failed. Please try again.",
      );
      setPaying(false);
      setCurrentIndex(null);
      setStripeSetup(null);
    }
  };

  useEffect(() => {
    if (!stripeSetup) return;

    let cancelled = false;
    (async () => {
      try {
        await loadStripeScript();
        if (cancelled || !stripeMountRef.current || !window.Stripe) return;
        const stripe = window.Stripe(stripeSetup.publishableKey);
        const elements = stripe.elements({ clientSecret: stripeSetup.clientSecret });
        const paymentElement = elements.create("payment");
        paymentElement.mount(stripeMountRef.current);
        stripeRefs.current = { stripe, elements, paymentElement };
        if (!cancelled) setStripeReady(true);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Unable to load Stripe");
          setStripeReady(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      stripeRefs.current?.paymentElement?.destroy();
      stripeRefs.current = null;
      setStripeReady(false);
    };
  }, [stripeSetup]);

  const handleStripeConfirm = async () => {
    const setup = stripeSetup;
    const refs = stripeRefs.current;
    if (!setup || !refs || stripeConfirming) return;

    setStripeConfirming(true);
    setError("");
    try {
      window.sessionStorage.setItem(
        PENDING_STRIPE_KEY,
        JSON.stringify({
          itemId: setup.item.id,
          paymentIntentId: setup.paymentIntentId,
        } satisfies PendingStripePayment),
      );
      const { error: stripeError } = await refs.stripe.confirmPayment({
        elements: refs.elements,
        confirmParams: {
          return_url: `${window.location.origin}/checkout?payment=return`,
        },
        redirect: "if_required",
      });
      if (stripeError) {
        throw new Error(stripeError.message || "Payment failed");
      }
      await confirmStripePayment(setup.paymentIntentId);
      clearPendingStripePayment();
      removeFromCart(setup.item.id);
      setPaidCount((count) => count + 1);
      setStripeSetup(null);
      setStripeReady(false);
      setCurrentIndex(null);
      await processQueue(setup.index + 1);
    } catch (e) {
      setError(
        e instanceof ApiError || e instanceof Error
          ? e.message
          : "Payment failed. Please try again.",
      );
    } finally {
      setStripeConfirming(false);
    }
  };

  if (!authChecked) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <Loader2 className={styles.spinner} size={28} />
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className={styles.page}>
        <div className={styles.successCard}>
          <CheckCircle2 size={56} className={styles.successIcon} />
          <h1>Payment successful</h1>
          <p>
            {paidCount || "Your"} course{paidCount === 1 ? "" : "s"} enrolled.
            Happy learning!
          </p>
          <div className={styles.successActions}>
            <Link href="/studentdashboard" className={styles.primaryBtn}>
              Go to dashboard
            </Link>
            <Link href="/all-courses" className={styles.secondaryBtn}>
              Browse more courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (confirmingReturn) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>
          <Loader2 className={styles.spinner} size={28} />
          <p>Confirming your payment…</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyCard}>
          <h1>Your cart is empty</h1>
          <p>Add a course to get started.</p>
          <Link href="/all-courses" className={styles.primaryBtn}>
            Browse courses
          </Link>
        </div>
      </div>
    );
  }

  const payLabel = stripeSetup
    ? `Pay ${formatPrice(stripeSetup.amount, "USD")}`
    : paying
      ? "Processing…"
      : `Pay ${totalsByCurrency.map((total) => formatPrice(total.total, total.currency)).join(" + ")}`;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link href="/all-courses" className={styles.backLink}>
          <ArrowLeft size={15} /> Continue shopping
        </Link>
        <h1 className={styles.title}>Checkout</h1>

        <div className={styles.grid}>
          <div className={styles.items}>
            <h2>Order summary</h2>
            {items.map((item, index) => (
              <div key={item.id} className={styles.itemRow}>
                <div className={styles.itemInfo}>
                  <p className={styles.itemTitle}>{item.title}</p>
                  <p className={styles.itemMeta}>
                    {[
                      item.instructor,
                      item.accommodationLabel,
                      item.batchLabel,
                      item.paymentMode === "deposit" ? "Advance Deposit" : "Full Fee",
                      itemCurrency(item),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className={styles.itemPrice}>
                  {item.originalPrice && item.originalPrice > item.price && (
                    <span className={styles.itemOriginal}>
                      {formatPrice(item.originalPrice, itemCurrency(item))}
                    </span>
                  )}
                  <span>{formatPrice(item.price, itemCurrency(item))}</span>
                  {currentIndex === index && paying && (
                    <span className={styles.itemProcessing}>Processing…</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.summary}>
            <h2>Payment</h2>
            <div className={styles.payMethod}>
              <Lock size={15} />
              <div>
                <p className={styles.payMethodName}>
                  {hasUsdItems && hasInrItems
                    ? "Razorpay + Stripe"
                    : hasUsdItems
                      ? "Stripe (Cards / International)"
                      : "Razorpay (UPI / Cards / NetBanking)"}
                </p>
                <p className={styles.payMethodSub}>
                  Secured checkout
                  {hasInrItems ? " · INR via Razorpay" : ""}
                  {hasUsdItems ? " · USD via Stripe" : ""}
                </p>
              </div>
            </div>

            {stripeSetup && (
              <div className={styles.stripePayment}>
                <div ref={stripeMountRef} className={styles.stripeMount} />
                {!stripeReady && (
                  <div className={styles.stripeLoading}>
                    <Loader2 className={styles.spinner} size={18} /> Loading secure card form…
                  </div>
                )}
              </div>
            )}

            <div className={styles.totals}>
              {totalsByCurrency.map((total) => {
                const savings = total.originalTotal - total.total;
                return (
                  <div key={total.currency} className={styles.currencyTotal}>
                    <div className={styles.totalRow}>
                      <span>Subtotal{totalsByCurrency.length > 1 ? ` (${total.currency})` : ""}</span>
                      <span>{formatPrice(total.originalTotal, total.currency)}</span>
                    </div>
                    {savings > 0 && (
                      <div className={`${styles.totalRow} ${styles.savings}`}>
                        <span>You save</span>
                        <span>−{formatPrice(savings, total.currency)}</span>
                      </div>
                    )}
                    <div className={`${styles.totalRow} ${styles.grand}`}>
                      <span>Total{totalsByCurrency.length > 1 ? ` (${total.currency})` : ""}</span>
                      <span>{formatPrice(total.total, total.currency)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {error && <p className={styles.error}>{error}</p>}
            {paying && paidCount > 0 && (
              <p className={styles.progress}>
                Enrolling… {paidCount}/{queueLength || items.length} courses done
              </p>
            )}

            <button
              className={styles.payBtn}
              onClick={stripeSetup ? handleStripeConfirm : handlePay}
              disabled={paying && !stripeSetup ? true : stripeConfirming || (stripeSetup ? !stripeReady : false)}
            >
              {stripeConfirming || (paying && !stripeSetup) ? (
                <>
                  <Loader2 size={16} className={styles.spinner} /> Processing…
                </>
              ) : (
                payLabel
              )}
            </button>
            <p className={styles.secureNote}>
              You will be enrolled automatically once payment is confirmed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
