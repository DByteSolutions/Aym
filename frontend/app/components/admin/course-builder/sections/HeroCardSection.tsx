"use client";

import type { HeroCardSection as HeroCardSectionType } from "@/app/types/CourseBuilder";
import MediaUpload from "../MediaUpload";
import styles from "./Section.module.css";

interface Props {
  value: HeroCardSectionType;
  onChange: (value: HeroCardSectionType) => void;
}

export default function HeroCardSection({ value, onChange }: Props) {
  const set = <K extends keyof HeroCardSectionType>(key: K, v: HeroCardSectionType[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Hero & Course Card</h3>
      <p className={styles.sectionHint}>Controls the public course page hero banner and the compact info card shown beside it.</p>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Page Main H1
          <input className={styles.formInput} value={value.pageH1} onChange={(e) => set("pageH1", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <MediaUpload label="Hero Image" type="image" value={value.heroImage} onChange={(url) => set("heroImage", url)} />
        <label className={styles.formLabel}>
          Hero Image Alt Text
          <input className={styles.formInput} value={value.heroImageAlt} onChange={(e) => set("heroImageAlt", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Course Card Header Label
          <input className={styles.formInput} value={value.cardHeaderLabel} onChange={(e) => set("cardHeaderLabel", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Duration Label
          <input className={styles.formInput} value={value.durationLabel} onChange={(e) => set("durationLabel", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Duration Value
          <input className={styles.formInput} value={value.durationValue} onChange={(e) => set("durationValue", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Date Value
          <input className={styles.formInput} value={value.dateValue} onChange={(e) => set("dateValue", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Level Label
          <input className={styles.formInput} value={value.levelLabel} onChange={(e) => set("levelLabel", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Level Value
          <input className={styles.formInput} value={value.levelValue} onChange={(e) => set("levelValue", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Date Label
          <input className={styles.formInput} value={value.dateLabel} onChange={(e) => set("dateLabel", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Certification Label
          <input className={styles.formInput} value={value.certificationLabel} onChange={(e) => set("certificationLabel", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Certification Value
          <input className={styles.formInput} value={value.certificationValue} onChange={(e) => set("certificationValue", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Language Value
          <input className={styles.formInput} value={value.languageValue} onChange={(e) => set("languageValue", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Yoga Style Label
          <input className={styles.formInput} value={value.yogaStyleLabel} onChange={(e) => set("yogaStyleLabel", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Yoga Style Value
          <input className={styles.formInput} value={value.yogaStyleValue} onChange={(e) => set("yogaStyleValue", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Yoga Style Subtext
          <input className={styles.formInput} value={value.yogaStyleSubtext} onChange={(e) => set("yogaStyleSubtext", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Course Fee Label
          <input className={styles.formInput} value={value.courseFeeLabel} onChange={(e) => set("courseFeeLabel", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Starting From Label
          <input className={styles.formInput} value={value.startingFromLabel} onChange={(e) => set("startingFromLabel", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Old Price
          <input type="number" className={styles.formInput} value={value.oldPrice} onChange={(e) => set("oldPrice", Number(e.target.value))} />
        </label>
        <label className={styles.formLabel}>
          New Price
          <input type="number" className={styles.formInput} value={value.newPrice} onChange={(e) => set("newPrice", Number(e.target.value))} />
        </label>
        <label className={styles.formLabel}>
          Currency
          <input className={styles.formInput} value={value.currency} onChange={(e) => set("currency", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Book Button Text
          <input className={styles.formInput} value={value.bookButtonText} onChange={(e) => set("bookButtonText", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Book Button URL
          <input className={styles.formInput} value={value.bookButtonUrl} onChange={(e) => set("bookButtonUrl", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Video Badge Text
          <input className={styles.formInput} value={value.videoBadgeText} onChange={(e) => set("videoBadgeText", e.target.value)} />
        </label>
      </div>
    </div>
  );
}
