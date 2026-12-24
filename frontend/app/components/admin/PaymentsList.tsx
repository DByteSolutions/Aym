"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Download, ShieldCheck, Plus, ChevronDown, FileSpreadsheet, FileText } from "lucide-react";
import {
  getAdminPayments,
  exportPaymentsCsv,
  fetchPaymentExportRows,
  getAdminPaymentPolicies,
  createAdminPaymentPolicy,
  updateAdminPaymentPolicy,
  type AdminPayment,
  type AdminPaymentPolicy,
} from "@/app/lib/adminApi";
import { exportPaymentsXlsx, exportPaymentsPdf } from "@/app/lib/exportPayments";
import StatusBadge, { getPaymentStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import Modal from "@/app/components/ui/Modal";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "./CoursesList.module.css";
import payStyles from "./PaymentsList.module.css";

export default function PaymentsList() {
  const [tab, setTab] = useState<"transactions" | "policies">("transactions");
  const [search, setSearch] = useState("");
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [policies, setPolicies] = useState<AdminPaymentPolicy[]>([]);
  const [editingPolicy, setEditingPolicy] = useState<Partial<AdminPaymentPolicy> | null>(null);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const runExport = async (format: "csv" | "xlsx" | "pdf") => {
    setExportOpen(false);
    setExporting(format);
    try {
      const params = { search: search || undefined };
      if (format === "csv") {
        await exportPaymentsCsv(params);
      } else {
        const rows = await fetchPaymentExportRows(params);
        if (format === "xlsx") await exportPaymentsXlsx(rows);
        else await exportPaymentsPdf(rows);
      }
    } catch {
      alert("Export failed. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getAdminPayments({ limit: 100 }).then((res) => setPayments(res.payments ?? [])),
      getAdminPaymentPolicies().then((list) => setPolicies(list)),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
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

  const savePolicy = async () => {
    if (!editingPolicy) return;
    setSavingPolicy(true);
    try {
      const id = editingPolicy._id || editingPolicy.id;
      if (id) {
        await updateAdminPaymentPolicy(id, editingPolicy);
      } else {
        await createAdminPaymentPolicy(editingPolicy);
      }
      setEditingPolicy(null);
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to save payment policy");
    } finally {
      setSavingPolicy(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Payments &amp; Fee Policies</h2>
          <p className={styles.subtitle}>
            {filtered.length} transactions · ₹{totalPaid.toLocaleString("en-IN")} collected · {policies.length} payment policies
          </p>
        </div>
        <div className={styles.headerActions}>
          <div className={payStyles.tabGroup}>
            <button
              type="button"
              className={`${payStyles.tabBtn} ${tab === "transactions" ? payStyles.tabBtnActive : ""}`}
              onClick={() => setTab("transactions")}
            >
              Transactions
            </button>
            <button
              type="button"
              className={`${payStyles.tabBtn} ${tab === "policies" ? payStyles.tabBtnActive : ""}`}
              onClick={() => setTab("policies")}
            >
              <ShieldCheck size={15} /> Payment Policies
            </button>
          </div>
          {tab === "transactions" ? (
            <>
              <div ref={exportRef} className={payStyles.exportWrap}>
                <button
                  type="button"
                  className={styles.addBtn}
                  onClick={() => setExportOpen((v) => !v)}
                  disabled={exporting !== null}
                  title="Export payments"
                >
                  <Download size={15} />
                  {exporting ? `Exporting ${exporting.toUpperCase()}…` : "Export"}
                  <ChevronDown size={14} />
                </button>
                {exportOpen && (
                  <div className={payStyles.exportMenu}>
                    {(
                      [
                        ["csv", "CSV file", Download],
                        ["xlsx", "Excel (.xlsx)", FileSpreadsheet],
                        ["pdf", "PDF document", FileText],
                      ] as const
                    ).map(([fmt, label, Icon]) => (
                      <button
                        key={fmt}
                        type="button"
                        className={payStyles.exportItem}
                        onClick={() => runExport(fmt)}
                      >
                        <Icon size={15} color="#ff7a00" />
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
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
            </>
          ) : (
            <button
              type="button"
              className={styles.addBtn}
              onClick={() =>
                setEditingPolicy({
                  name: "",
                  code: "",
                  allowFullPayment: true,
                  allowAdvanceDeposit: true,
                  depositAmountUSD: 100,
                  depositAmountINR: 0,
                  paypalFeeUSD: 10,
                  gstPercent: 5,
                  applyGstAutomatically: false,
                  cardFeePercent: 3.5,
                  applyCardFeeAutomatically: false,
                  balanceDuePolicy: "Remaining balance payable on arrival.",
                  refundPolicy: "",
                  verificationStatus: "needs-confirmation",
                  isActive: true,
                })
              }
            >
              <Plus size={15} /> New Policy
            </button>
          )}
        </div>
      </div>

      {tab === "transactions" ? (
        <div className={tableStyles.tableWrap}>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Mode / Tier</th>
                <th>Method</th>
                <th>Transaction Ref</th>
                <th>Paid On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: any) => (
                <tr key={p.id}>
                  <td className={payStyles.cellStrong}>{p.userName || "—"}</td>
                  <td className={payStyles.cellMuted}>{p.courseTitle || "—"}</td>
                  <td className={payStyles.cellMuted}>
                    {p.currency || "₹"} {(p.amount || 0).toLocaleString()}
                  </td>
                  <td className={payStyles.cellSmall}>
                    {p.paymentMode === "deposit" ? "Advance Deposit" : "Full Fee"}
                    {p.pricingSnapshot?.accommodationLabel ? ` · ${p.pricingSnapshot.accommodationLabel}` : ""}
                  </td>
                  <td className={payStyles.cellMuted}>{p.gateway}</td>
                  <td className={payStyles.cellMuted}>{p.paymentId || p.orderId || "—"}</td>
                  <td className={payStyles.cellMuted}>{paidOn(p)}</td>
                  <td>
                    <StatusBadge label={formatStatusLabel(p.status)} variant={getPaymentStatusVariant(p.status)} />
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className={tableStyles.emptyCell}>No transactions found.</td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={8} className={tableStyles.emptyCell}>Loading…</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          <Modal
            isOpen={Boolean(editingPolicy)}
            onClose={() => setEditingPolicy(null)}
            title={editingPolicy?._id ? `Edit Policy: ${editingPolicy.name}` : "Create Payment Policy"}
            size="lg"
          >
            {editingPolicy && (
            <div className={payStyles.formStack}>
              <div className={payStyles.formGrid}>
                <label className={payStyles.formLabel}>
                  Policy Name
                  <input
                    className={payStyles.formInput}
                    value={editingPolicy.name || ""}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, name: e.target.value })}
                  />
                </label>
                <label className={payStyles.formLabel}>
                  Code
                  <input
                    className={payStyles.formInput}
                    value={editingPolicy.code || ""}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, code: e.target.value })}
                  />
                </label>
                <label className={payStyles.formLabel}>
                  Deposit USD ($)
                  <input
                    className={payStyles.formInput}
                    type="number"
                    value={editingPolicy.depositAmountUSD ?? 0}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, depositAmountUSD: Number(e.target.value) })}
                  />
                </label>
                <label className={payStyles.formLabel}>
                  Deposit INR (₹)
                  <input
                    className={payStyles.formInput}
                    type="number"
                    value={editingPolicy.depositAmountINR ?? 0}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, depositAmountINR: Number(e.target.value) })}
                  />
                </label>
                <label className={payStyles.formLabel}>
                  PayPal Charge (USD)
                  <input
                    className={payStyles.formInput}
                    type="number"
                    value={editingPolicy.paypalFeeUSD ?? 0}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, paypalFeeUSD: Number(e.target.value) })}
                  />
                </label>
                <label className={payStyles.formLabel}>
                  Verification Status
                  <select
                    className={payStyles.formInput}
                    value={editingPolicy.verificationStatus || "needs-confirmation"}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, verificationStatus: e.target.value as any })}
                  >
                    <option value="verified">Verified</option>
                    <option value="needs-confirmation">Needs Confirmation</option>
                  </select>
                </label>
              </div>
              <label className={payStyles.formLabel}>
                Balance Due Policy
                <input
                  className={payStyles.formInput}
                  value={editingPolicy.balanceDuePolicy || ""}
                  onChange={(e) => setEditingPolicy({ ...editingPolicy, balanceDuePolicy: e.target.value })}
                />
              </label>
              <label className={payStyles.formLabel}>
                Refund &amp; Cancellation Policy
                <textarea
                  className={payStyles.formInput}
                  rows={2}
                  value={editingPolicy.refundPolicy || ""}
                  onChange={(e) => setEditingPolicy({ ...editingPolicy, refundPolicy: e.target.value })}
                />
              </label>
              <div className={payStyles.formChecks}>
                <label className={payStyles.formCheck}>
                  <input
                    type="checkbox"
                    checked={editingPolicy.allowFullPayment !== false}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, allowFullPayment: e.target.checked })}
                  />
                  Allow Full Payment
                </label>
                <label className={payStyles.formCheck}>
                  <input
                    type="checkbox"
                    checked={editingPolicy.allowAdvanceDeposit !== false}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, allowAdvanceDeposit: e.target.checked })}
                  />
                  Allow Advance Deposit
                </label>
                <label className={payStyles.formCheck}>
                  <input
                    type="checkbox"
                    checked={Boolean(editingPolicy.applyGstAutomatically)}
                    onChange={(e) => setEditingPolicy({ ...editingPolicy, applyGstAutomatically: e.target.checked })}
                  />
                  Auto-apply GST ({editingPolicy.gstPercent ?? 5}%)
                </label>
              </div>
              <div className={payStyles.formActions}>
                <button type="button" className={styles.addBtn} onClick={savePolicy} disabled={savingPolicy}>
                  {savingPolicy ? "Saving…" : "Save Policy"}
                </button>
                <button
                  type="button"
                  className={payStyles.cancelBtn}
                  onClick={() => setEditingPolicy(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
            )}
          </Modal>

          <div className={tableStyles.tableWrap}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Policy Name</th>
                  <th>Deposit (USD / INR)</th>
                  <th>PayPal / Tax Note</th>
                  <th>Verification</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {policies.map((pol) => (
                  <tr key={pol._id || pol.code}>
                    <td>
                      <div className={payStyles.cellStrong}>{pol.name}</div>
                      <div className={payStyles.cellSub}>{pol.code}</div>
                    </td>
                    <td>
                      {pol.allowAdvanceDeposit
                        ? `$${pol.depositAmountUSD} / ₹${pol.depositAmountINR.toLocaleString("en-IN")}`
                        : "Full payment only"}
                    </td>
                    <td className={payStyles.cellSub}>
                      {pol.paypalFeeUSD > 0 ? `PayPal +$${pol.paypalFeeUSD} · ` : ""}
                      GST {pol.gstPercent}% ({pol.applyGstAutomatically ? "Auto" : "Manual"})
                    </td>
                    <td>
                      <StatusBadge
                        label={pol.verificationStatus === "verified" ? "Verified" : "Needs Confirmation"}
                        variant={pol.verificationStatus === "verified" ? "success" : "warning"}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={payStyles.editBtn}
                        onClick={() => setEditingPolicy(pol)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
