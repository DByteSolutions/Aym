"use client";

import type { DatesFeesSection as DatesFeesSectionType, CourseType } from "@/app/types/CourseBuilder";
import StringListEditor from "../StringListEditor";
import styles from "./Section.module.css";

interface Props {
  value: DatesFeesSectionType;
  onChange: (value: DatesFeesSectionType) => void;
  courseType: CourseType;
}

export default function DatesFeesSection({ value, onChange, courseType }: Props) {
  const set = <K extends keyof DatesFeesSectionType>(key: K, v: DatesFeesSectionType[K]) =>
    onChange({ ...value, [key]: v });

  const isFree = courseType === "free";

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
