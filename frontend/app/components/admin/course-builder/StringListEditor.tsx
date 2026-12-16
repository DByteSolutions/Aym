"use client";

import { Plus, Trash2 } from "lucide-react";
import styles from "./sections/Section.module.css";

interface StringListEditorProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}

export default function StringListEditor({ label, items, onChange, placeholder }: StringListEditorProps) {
  const updateItem = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const addItem = () => onChange([...items, ""]);

  return (
    <div className={styles.formRow}>
      <label className={styles.formLabel}>{label}</label>
      <div className={styles.repeatList}>
        {items.map((item, i) => (
          <div key={i} className={styles.tagInput}>
            <input
              className={styles.formInput}
              value={item}
              placeholder={placeholder}
              onChange={(e) => updateItem(i, e.target.value)}
            />
            <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => removeItem(i)} aria-label="Remove">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className={styles.addBtn} onClick={addItem}>
        <Plus size={14} /> Add {label}
      </button>
    </div>
  );
}
