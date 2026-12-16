"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { getAdminPayments, exportPaymentsCsv, type AdminPayment } from "@/app/lib/adminApi";
import { Download } from "lucide-react";
import StatusBadge, { getPaymentStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "./CoursesList.module.css";

export default function PaymentsList() {
  const [search, setSearch] = useState("");
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAdminPayments({ limit: 100 })
      .then((res) => {
        if (!cancelled) setPayments(res.payments ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        (p.userName || "").toLowerCase().includes(q) ||
        (p.courseTitle || "").toLowerCase().includes(q) ||
        (p.orderId || "").toLowerCase().includes(q) ||
        (p.paymentId || "").toLowerCase().includes(q)
    );
  }, [payments, search]);

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const paidOn = (p: AdminPayment) =>
    p.paidAt ? new Date(p.paidAt).toLocaleDateString("en-IN") : "—";

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Payments</h2>
          <p className={styles.subtitle}>
            {filtered.length} transactions · ₹{totalPaid.toLocaleString("en-IN")} collected
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => exportPaymentsCsv({ search: search || undefined }).catch(() => alert("Export failed"))}
            title="Download payments as CSV"
          >
            <Download size={15} /> Export CSV
          </button>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by student, course or transaction ref"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className={tableStyles.tableWrap}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Transaction Ref</th>
              <th>Paid On</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600 }}>{p.userName || "—"}</td>
                <td style={{ color: "#888" }}>{p.courseTitle || "—"}</td>
                <td style={{ color: "#888" }}>
                  {p.currency || "₹"} {(p.amount || 0).toLocaleString()}
                </td>
                <td style={{ color: "#888" }}>{p.gateway}</td>
                <td style={{ color: "#888" }}>{p.paymentId || p.orderId || "—"}</td>
                <td style={{ color: "#888" }}>{paidOn(p)}</td>
                <td>
                  <StatusBadge label={formatStatusLabel(p.status)} variant={getPaymentStatusVariant(p.status)} />
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className={tableStyles.emptyCell}>No transactions found.</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={7} className={tableStyles.emptyCell}>Loading…</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
