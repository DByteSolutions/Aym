"use client";

import type { AshtangaHathaSection as AshtangaHathaSectionType } from "@/app/types/CourseBuilder";
import StringListEditor from "../StringListEditor";
import MediaUpload from "../MediaUpload";
import styles from "./Section.module.css";

interface Props {
  value: AshtangaHathaSectionType;
  onChange: (value: AshtangaHathaSectionType) => void;
}

export default function AshtangaHathaSection({ value, onChange }: Props) {
  const set = <K extends keyof AshtangaHathaSectionType>(key: K, v: AshtangaHathaSectionType[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Ashtanga & Hatha Yoga</h3>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Section Heading
          <input className={styles.formInput} value={value.sectionHeading} onChange={(e) => set("sectionHeading", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Subtitle
          <input className={styles.formInput} value={value.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <MediaUpload label="Image" type="image" value={value.image} onChange={(url) => set("image", url)} />
        <label className={styles.formLabel}>
          Image Alt Text
          <input className={styles.formInput} value={value.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Description
          <textarea className={styles.formTextarea} value={value.description} onChange={(e) => set("description", e.target.value)} />
        </label>
      </div>

      <StringListEditor label="Pills / Highlights" items={value.pills} onChange={(v) => set("pills", v)} />

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Ashtanga Content
          <textarea className={styles.formTextarea} value={value.ashtangaContent} onChange={(e) => set("ashtangaContent", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Hatha Content
          <textarea className={styles.formTextarea} value={value.hathaContent} onChange={(e) => set("hathaContent", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <StringListEditor label="Foundation Item" items={value.foundationItems} onChange={(v) => set("foundationItems", v)} />
        <StringListEditor label="Yoga Asana Item" items={value.yogaAsanaItems} onChange={(v) => set("yogaAsanaItems", v)} />
      </div>
    </div>
  );
}
