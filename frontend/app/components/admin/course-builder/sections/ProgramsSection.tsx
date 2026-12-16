"use client";

import { Plus, Trash2 } from "lucide-react";
import type { ProgramsSection as ProgramsSectionType, ProgramItem, ScheduleRow } from "@/app/types/CourseBuilder";
import styles from "./Section.module.css";

interface Props {
  value: ProgramsSectionType;
  onChange: (value: ProgramsSectionType) => void;
}

export default function ProgramsSection({ value, onChange }: Props) {
  const set = <K extends keyof ProgramsSectionType>(key: K, v: ProgramsSectionType[K]) =>
    onChange({ ...value, [key]: v });

  const updateItem = (index: number, patch: Partial<ProgramItem>) => {
    set("programItems", value.programItems.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  };
  const addItem = () => set("programItems", [...value.programItems, { id: `pi${Date.now()}`, title: "", description: "" }]);
  const removeItem = (index: number) => set("programItems", value.programItems.filter((_, i) => i !== index));

  const updateRow = (index: number, patch: Partial<ScheduleRow>) => {
    set("scheduleRows", value.scheduleRows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };
  const addRow = () => set("scheduleRows", [...value.scheduleRows, { id: `sr${Date.now()}`, time: "", activity: "", description: "" }]);
  const removeRow = (index: number) => set("scheduleRows", value.scheduleRows.filter((_, i) => i !== index));

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Programs</h3>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Program Heading
          <input className={styles.formInput} value={value.programHeading} onChange={(e) => set("programHeading", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Program Description
          <input className={styles.formInput} value={value.programDescription} onChange={(e) => set("programDescription", e.target.value)} />
        </label>
      </div>

      <div className={styles.repeatCard}>
        <div className={styles.repeatCardHeader}>
          <span className={styles.repeatCardLabel}>Program Items</span>
        </div>
        <div className={styles.repeatList}>
          {value.programItems.map((item, i) => (
            <div key={item.id} className={styles.repeatCard}>
              <div className={styles.repeatCardHeader}>
                <span className={styles.repeatCardLabel}>Item {i + 1}</span>
                <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => removeItem(i)} aria-label="Remove item">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className={styles.formRow2}>
                <label className={styles.formLabel}>
                  Title
                  <input className={styles.formInput} value={item.title} onChange={(e) => updateItem(i, { title: e.target.value })} />
                </label>
                <label className={styles.formLabel}>
                  Description
                  <input className={styles.formInput} value={item.description} onChange={(e) => updateItem(i, { description: e.target.value })} />
                </label>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className={styles.addBtn} onClick={addItem}>
          <Plus size={14} /> Add Program Item
        </button>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Schedule Introduction
          <textarea className={styles.formTextarea} value={value.scheduleIntroduction} onChange={(e) => set("scheduleIntroduction", e.target.value)} />
        </label>
      </div>

      <div className={styles.repeatCard}>
        <div className={styles.repeatCardHeader}>
          <span className={styles.repeatCardLabel}>Schedule Rows</span>
        </div>
        <div className={styles.repeatList}>
          {value.scheduleRows.map((row, i) => (
            <div key={row.id} className={styles.repeatCard}>
              <div className={styles.repeatCardHeader}>
                <span className={styles.repeatCardLabel}>Row {i + 1}</span>
                <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => removeRow(i)} aria-label="Remove row">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className={styles.formRow3}>
                <label className={styles.formLabel}>
                  Time
                  <input className={styles.formInput} value={row.time} onChange={(e) => updateRow(i, { time: e.target.value })} />
                </label>
                <label className={styles.formLabel}>
                  Activity
                  <input className={styles.formInput} value={row.activity} onChange={(e) => updateRow(i, { activity: e.target.value })} />
                </label>
                <label className={styles.formLabel}>
                  Description
                  <input className={styles.formInput} value={row.description} onChange={(e) => updateRow(i, { description: e.target.value })} />
                </label>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className={styles.addBtn} onClick={addRow}>
          <Plus size={14} /> Add Schedule Row
        </button>
      </div>
    </div>
  );
}
