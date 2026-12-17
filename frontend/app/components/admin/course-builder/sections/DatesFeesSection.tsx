"use client";

import { useEffect, useState } from "react";
import type {
  Course,
  DatesFeesSection as DatesFeesSectionType,
  CourseType,
  AccommodationPricingItem,
  CourseBatchItem,
} from "@/app/types/CourseBuilder";
import { getAdminPaymentPolicies, type AdminPaymentPolicy } from "@/app/lib/adminApi";
import StringListEditor from "../StringListEditor";
import styles from "./Section.module.css";

interface Props {
  value: DatesFeesSectionType;
  onChange: (value: DatesFeesSectionType) => void;
  courseType: CourseType;
  course?: Course;
  onPatchCourse?: (patch: Partial<Course>) => void;
}

export default function DatesFeesSection({ value, onChange, courseType, course, onPatchCourse }: Props) {
  const [policies, setPolicies] = useState<AdminPaymentPolicy[]>([]);

  useEffect(() => {
    getAdminPaymentPolicies().then(setPolicies).catch(() => {});
  }, []);

  const set = <K extends keyof DatesFeesSectionType>(key: K, v: DatesFeesSectionType[K]) =>
    onChange({ ...value, [key]: v });

  const isFree = courseType === "free";
  const pricing = course?.pricing || {
    pricingStatus: "verified",
    inr: { min: null, max: null, display: "" },
    usd: { min: null, max: null, display: "" },
    accommodations: [],
    conflictingNotes: "",
  };
  const accommodations: AccommodationPricingItem[] = pricing.accommodations || [];
  const batches: CourseBatchItem[] = course?.batches || [];
  const policyId =
    typeof course?.paymentPolicy === "object" && course.paymentPolicy
      ? course.paymentPolicy._id || course.paymentPolicy.id || ""
      : course?.paymentPolicy || "";

  const patchPricing = (next: Partial<typeof pricing>) => {
    onPatchCourse?.({ pricing: { ...pricing, ...next } });
  };

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Dates & Fee Inclusions</h3>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Course Dates (display text)
          <input className={styles.formInput} value={value.courseDates} onChange={(e) => set("courseDates", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Start Date
          <input type="date" className={styles.formInput} value={value.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          End Date
          <input type="date" className={styles.formInput} value={value.endDate} onChange={(e) => set("endDate", e.target.value)} />
        </label>
      </div>

      {isFree ? (
        <p className={styles.disabledNote}>Course Type is Free — fee, discount and payment fields are hidden.</p>
      ) : (
        <>
          <div className={styles.formRow3}>
            <label className={styles.formLabel}>
              Course Fee
              <input type="number" className={styles.formInput} value={value.courseFee} onChange={(e) => set("courseFee", Number(e.target.value))} />
            </label>
            <label className={styles.formLabel}>
              Discounted Fee
              <input type="number" className={styles.formInput} value={value.discountedFee} onChange={(e) => set("discountedFee", Number(e.target.value))} />
            </label>
            <label className={styles.formLabel}>
              Currency
              <input className={styles.formInput} value={value.currency} onChange={(e) => set("currency", e.target.value)} />
            </label>
          </div>

          <div className={styles.formRow}>
            <label className={styles.formLabel}>
              Payment Information
              <textarea className={styles.formTextarea} value={value.paymentInformation} onChange={(e) => set("paymentInformation", e.target.value)} />
            </label>
          </div>

          <div className={styles.formRow2}>
            <StringListEditor label="Included in Course Fee" items={value.includedInFee} onChange={(v) => set("includedInFee", v)} />
            <StringListEditor label="Not Included in Course Fee" items={value.notIncludedInFee} onChange={(v) => set("notIncludedInFee", v)} />
          </div>

          {onPatchCourse && (
            <div style={{ borderTop: "1px solid #eee", paddingTop: 16, display: "grid", gap: 14 }}>
              <h4 style={{ margin: 0, fontSize: 15 }}>Official Dual-Currency Pricing, Accommodations &amp; Batches</h4>
              <div className={styles.formRow3}>
                <label className={styles.formLabel}>
                  Pricing Verification Status
                  <select
                    className={styles.formInput}
                    value={pricing.pricingStatus || "verified"}
                    onChange={(e) => patchPricing({ pricingStatus: e.target.value as any })}
                  >
                    <option value="verified">Verified</option>
                    <option value="needs-confirmation">Needs Confirmation</option>
                    <option value="enquire">Enquire for Pricing (Disable Payment)</option>
                  </select>
                </label>
                <label className={styles.formLabel}>
                  Payment Policy
                  <select
                    className={styles.formInput}
                    value={policyId}
                    onChange={(e) => onPatchCourse({ paymentPolicy: e.target.value || null })}
                  >
                    <option value="">None / Default</option>
                    {policies.map((p) => (
                      <option key={p._id || p.code} value={p._id || p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.formLabel}>
                  Enrollment Capacity
                  <input
                    type="number"
                    className={styles.formInput}
                    value={course?.enrollmentCapacity ?? 25}
                    onChange={(e) => onPatchCourse({ enrollmentCapacity: Number(e.target.value) })}
                  />
                </label>
              </div>

              <div className={styles.formRow2}>
                <label className={styles.formLabel}>
                  INR Base / Min (₹)
                  <input
                    type="number"
                    className={styles.formInput}
                    value={pricing.inr?.min ?? ""}
                    onChange={(e) =>
                      patchPricing({
                        inr: { ...pricing.inr, min: e.target.value === "" ? null : Number(e.target.value) },
                      })
                    }
                  />
                </label>
                <label className={styles.formLabel}>
                  USD Base / Min ($)
                  <input
                    type="number"
                    className={styles.formInput}
                    value={pricing.usd?.min ?? ""}
                    onChange={(e) =>
                      patchPricing({
                        usd: { ...pricing.usd, min: e.target.value === "" ? null : Number(e.target.value) },
                      })
                    }
                  />
                </label>
              </div>

              <label className={styles.formLabel}>
                Conflicting / Verification Notes
                <textarea
                  className={styles.formTextarea}
                  rows={2}
                  value={pricing.conflictingNotes || ""}
                  onChange={(e) => patchPricing({ conflictingNotes: e.target.value })}
                />
              </label>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong style={{ fontSize: 13 }}>Accommodation Tiers ({accommodations.length})</strong>
                  <button
                    type="button"
                    onClick={() =>
                      patchPricing({
                        accommodations: [
                          ...accommodations,
                          { type: "shared", label: "Shared Room", inr: null, usd: null, available: true },
                        ],
                      })
                    }
                    style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #ff7a00", color: "#ff7a00", background: "#fff4e8", fontWeight: 600, fontSize: 12, cursor: "pointer" }}
                  >
                    + Add Tier
                  </button>
                </div>
                {accommodations.map((acc, idx) => (
                  <div key={idx} className={styles.formRow3} style={{ marginBottom: 8 }}>
                    <select
                      className={styles.formInput}
                      value={acc.type}
                      onChange={(e) => {
                        const next = [...accommodations];
                        next[idx] = { ...acc, type: e.target.value as any };
                        patchPricing({ accommodations: next });
                      }}
                    >
                      <option value="dormitory">Dormitory</option>
                      <option value="shared">Shared / Twin</option>
                      <option value="private">Private Room</option>
                      <option value="luxury">Luxury Room</option>
                      <option value="course-only">Course Only</option>
                    </select>
                    <input
                      type="number"
                      className={styles.formInput}
                      placeholder="INR ₹"
                      value={acc.inr ?? ""}
                      onChange={(e) => {
                        const next = [...accommodations];
                        next[idx] = { ...acc, inr: e.target.value === "" ? null : Number(e.target.value) };
                        patchPricing({ accommodations: next });
                      }}
                    />
                    <div style={{ display: "flex", gap: 6 }}>
                      <input
                        type="number"
                        className={styles.formInput}
                        placeholder="USD $"
                        value={acc.usd ?? ""}
                        onChange={(e) => {
                          const next = [...accommodations];
                          next[idx] = { ...acc, usd: e.target.value === "" ? null : Number(e.target.value) };
                          patchPricing({ accommodations: next });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => patchPricing({ accommodations: accommodations.filter((_, i) => i !== idx) })}
                        style={{ padding: "0 10px", borderRadius: 6, border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", cursor: "pointer" }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong style={{ fontSize: 13 }}>Course Batches ({batches.length})</strong>
                  <button
                    type="button"
                    onClick={() =>
                      onPatchCourse({
                        batches: [
                          ...batches,
                          {
                            id: `batch-${Date.now()}`,
                            startDate: "",
                            endDate: "",
                            label: "",
                            seatsTotal: 25,
                            seatsBooked: 0,
                            status: "open",
                          },
                        ],
                      })
                    }
                    style={{ padding: "5px 10px", borderRadius: 6, border: "1px solid #ff7a00", color: "#ff7a00", background: "#fff4e8", fontWeight: 600, fontSize: 12, cursor: "pointer" }}
                  >
                    + Add Batch
                  </button>
                </div>
                {batches.map((b, idx) => (
                  <div key={b.id || idx} className={styles.formRow3} style={{ marginBottom: 8 }}>
                    <input
                      className={styles.formInput}
                      placeholder="Label (e.g. 05 Jan – 28 Jan 2027)"
                      value={b.label || ""}
                      onChange={(e) => {
                        const next = [...batches];
                        next[idx] = { ...b, label: e.target.value };
                        onPatchCourse({ batches: next });
                      }}
                    />
                    <input
                      type="date"
                      className={styles.formInput}
                      value={b.startDate || ""}
                      onChange={(e) => {
                        const next = [...batches];
                        next[idx] = { ...b, startDate: e.target.value };
                        onPatchCourse({ batches: next });
                      }}
                    />
                    <div style={{ display: "flex", gap: 6 }}>
                      <select
                        className={styles.formInput}
                        value={b.status || "open"}
                        onChange={(e) => {
                          const next = [...batches];
                          next[idx] = { ...b, status: e.target.value as any };
                          onPatchCourse({ batches: next });
                        }}
                      >
                        <option value="open">Open</option>
                        <option value="filling-fast">Filling Fast</option>
                        <option value="full">Full</option>
                        <option value="closed">Closed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onPatchCourse({ batches: batches.filter((_, i) => i !== idx) })}
                        style={{ padding: "0 10px", borderRadius: 6, border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", cursor: "pointer" }}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Accommodation Details
          <textarea className={styles.formTextarea} value={value.accommodationDetails} onChange={(e) => set("accommodationDetails", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Food Details
          <textarea className={styles.formTextarea} value={value.foodDetails} onChange={(e) => set("foodDetails", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Transport Details
          <textarea className={styles.formTextarea} value={value.transportDetails} onChange={(e) => set("transportDetails", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Study Material Details
          <textarea className={styles.formTextarea} value={value.studyMaterialDetails} onChange={(e) => set("studyMaterialDetails", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Certification Details
          <textarea className={styles.formTextarea} value={value.certificationDetails} onChange={(e) => set("certificationDetails", e.target.value)} />
        </label>
      </div>
    </div>
  );
}
