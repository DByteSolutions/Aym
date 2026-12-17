"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, ArrowLeft, Loader2 } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { fetchMe } from "@/app/lib/roleAuth";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  ApiError,
} from "@/app/lib/studentApi";
import styles from "./checkout.module.css";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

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

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, totalOriginalPrice, clearCart } = useCart();
  const [user, setUser] = useState<any | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [paidCount, setPaidCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((u) => {
        if (cancelled) return;
        if (!u) {
          router.replace("/auth/login");
          return;
        }
        setUser(u);
        setAuthChecked(true);
      })
      .catch(() => {
        if (!cancelled) router.replace("/auth/login");
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const savings = Math.max(0, totalOriginalPrice - totalPrice);

  const payWithRazorpay = async (item: (typeof items)[number]) => {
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
        handler: async (response: any) => {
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
      rzp.on("payment.failed", (resp: any) => {
        reject(new Error(resp?.error?.description || "Payment failed"));
      });
      rzp.open();
    });
  };

  const handlePay = async () => {
    if (paying || items.length === 0) return;
    setPaying(true);
    setError("");
    setPaidCount(0);
    try {
      for (const item of items) {
        await payWithRazorpay(item);
        setPaidCount((c) => c + 1);
      }
      clearCart();
      setDone(true);
    } catch (e) {
      setError(
        e instanceof ApiError || e instanceof Error
          ? e.message
          : "Payment failed. Please try again."
      );
    } finally {
      setPaying(false);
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
            {items.length || "Your"} course{items.length === 1 ? "" : "s"} enrolled.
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
            {items.map((item) => (
              <div key={item.id} className={styles.itemRow}>
                <div className={styles.itemInfo}>
                  <p className={styles.itemTitle}>{item.title}</p>
                  <p className={styles.itemMeta}>
                    {[
                      item.instructor,
                      item.accommodationLabel,
                      item.batchLabel,
                      item.paymentMode === "deposit" ? "Advance Deposit" : "Full Fee",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className={styles.itemPrice}>
                  {item.originalPrice && item.originalPrice > item.price && (
                    <span className={styles.itemOriginal}>
                      ₹{item.originalPrice.toLocaleString()}
                    </span>
                  )}
                  <span>₹{item.price.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.summary}>
            <h2>Payment</h2>
            <div className={styles.payMethod}>
              <Lock size={15} />
              <div>
                <p className={styles.payMethodName}>Razorpay (UPI / Cards / NetBanking)</p>
                <p className={styles.payMethodSub}>Secured by Razorpay · INR</p>
              </div>
            </div>

            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>₹{totalOriginalPrice.toLocaleString()}</span>
              </div>
              {savings > 0 && (
                <div className={`${styles.totalRow} ${styles.savings}`}>
                  <span>You save</span>
                  <span>−₹{savings.toLocaleString()}</span>
                </div>
              )}
              <div className={`${styles.totalRow} ${styles.grand}`}>
                <span>Total</span>
                <span>₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>

            {error && <p className={styles.error}>{error}</p>}
            {paying && paidCount > 0 && (
              <p className={styles.progress}>
                Enrolling… {paidCount}/{items.length} courses done
              </p>
            )}

            <button
              className={styles.payBtn}
              onClick={handlePay}
              disabled={paying}
            >
              {paying ? (
                <>
                  <Loader2 size={16} className={styles.spinner} /> Processing…
                </>
              ) : (
                `Pay ₹${totalPrice.toLocaleString()}`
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
