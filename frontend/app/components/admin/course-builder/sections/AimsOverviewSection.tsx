"use client";

import { Plus, Trash2 } from "lucide-react";
import type { AimsOverviewSection as AimsOverviewSectionType, HighlightItem } from "@/app/types/CourseBuilder";
import StringListEditor from "../StringListEditor";
import styles from "./Section.module.css";

interface Props {
  value: AimsOverviewSectionType;
  onChange: (value: AimsOverviewSectionType) => void;
}

export default function AimsOverviewSection({ value, onChange }: Props) {
  const set = <K extends keyof AimsOverviewSectionType>(key: K, v: AimsOverviewSectionType[K]) =>
    onChange({ ...value, [key]: v });

  const updateHighlight = (index: number, text: string) => {
    const next = value.courseHighlights.map((h, i) => (i === index ? { ...h, text } : h));
    set("courseHighlights", next);
  };

  const addHighlight = () => {
    const item: HighlightItem = { id: `h${Date.now()}`, text: "" };
    set("courseHighlights", [...value.courseHighlights, item]);
  };

  const removeHighlight = (index: number) => {
    set("courseHighlights", value.courseHighlights.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Aims & Overview</h3>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Aims Heading
          <input className={styles.formInput} value={value.aimsHeading} onChange={(e) => set("aimsHeading", e.target.value)} />
        </label>
      </div>

      <StringListEditor
        label="Aims Introduction Paragraph"
        items={value.aimsIntroParagraphs}
        onChange={(v) => set("aimsIntroParagraphs", v)}
      />

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Aims Outro
          <textarea className={styles.formTextarea} value={value.aimsOutro} onChange={(e) => set("aimsOutro", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Overview Heading
          <input className={styles.formInput} value={value.overviewHeading} onChange={(e) => set("overviewHeading", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Credits
          <input className={styles.formInput} value={value.credits} onChange={(e) => set("credits", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Overview Description
          <textarea className={styles.formTextarea} value={value.overviewDescription} onChange={(e) => set("overviewDescription", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Duration
          <input className={styles.formInput} value={value.duration} onChange={(e) => set("duration", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Level
          <input className={styles.formInput} value={value.level} onChange={(e) => set("level", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Certification
          <input className={styles.formInput} value={value.certification} onChange={(e) => set("certification", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Language
          <input className={styles.formInput} value={value.language} onChange={(e) => set("language", e.target.value)} />
        </label>
      </div>

      <div className={styles.repeatCard}>
        <div className={styles.repeatCardHeader}>
          <span className={styles.repeatCardLabel}>Course Highlights</span>
        </div>
        <div className={styles.repeatList}>
          {value.courseHighlights.map((h, i) => (
            <div key={h.id} className={styles.tagInput}>
              <input className={styles.formInput} value={h.text} onChange={(e) => updateHighlight(i, e.target.value)} />
              <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => removeHighlight(i)} aria-label="Remove highlight">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" className={styles.addBtn} onClick={addHighlight}>
          <Plus size={14} /> Add Highlight
        </button>
      </div>
    </div>
  );
}
