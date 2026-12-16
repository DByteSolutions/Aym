"use client";

import { Plus, Trash2 } from "lucide-react";
import type { FaqItem, SeoSettings } from "@/app/types/CourseBuilder";
import styles from "./Section.module.css";

interface Props {
  faq: FaqItem[];
  seo: SeoSettings;
  onFaqChange: (faq: FaqItem[]) => void;
  onSeoChange: (seo: SeoSettings) => void;
}

export default function FaqSeoSection({ faq, seo, onFaqChange, onSeoChange }: Props) {
  const updateFaq = (index: number, patch: Partial<FaqItem>) => {
    onFaqChange(faq.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };
  const addFaq = () => onFaqChange([...faq, { id: `f${Date.now()}`, question: "", answer: "" }]);
  const removeFaq = (index: number) => onFaqChange(faq.filter((_, i) => i !== index));

  const setSeo = <K extends keyof SeoSettings>(key: K, v: SeoSettings[K]) => onSeoChange({ ...seo, [key]: v });

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>FAQ</h3>
      <div className={styles.repeatList}>
        {faq.map((item, i) => (
          <div key={item.id} className={styles.repeatCard}>
            <div className={styles.repeatCardHeader}>
              <span className={styles.repeatCardLabel}>FAQ {i + 1}</span>
              <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => removeFaq(i)} aria-label="Remove FAQ">
                <Trash2 size={14} />
              </button>
            </div>
            <label className={styles.formLabel}>
              Question
              <input className={styles.formInput} value={item.question} onChange={(e) => updateFaq(i, { question: e.target.value })} />
            </label>
            <label className={styles.formLabel}>
              Answer
              <textarea className={styles.formTextarea} value={item.answer} onChange={(e) => updateFaq(i, { answer: e.target.value })} />
            </label>
          </div>
        ))}
      </div>
      <button type="button" className={styles.addBtn} onClick={addFaq}>
        <Plus size={14} /> Add FAQ
      </button>

      <h3 className={styles.sectionTitle} style={{ marginTop: 8 }}>SEO Settings</h3>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Meta Title
          <input className={styles.formInput} value={seo.metaTitle} onChange={(e) => setSeo("metaTitle", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          Meta Keywords
          <input className={styles.formInput} value={seo.metaKeywords} onChange={(e) => setSeo("metaKeywords", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Meta Description
          <textarea className={styles.formTextarea} value={seo.metaDescription} onChange={(e) => setSeo("metaDescription", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Canonical URL
          <input className={styles.formInput} value={seo.canonicalUrl} onChange={(e) => setSeo("canonicalUrl", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          OG Title
          <input className={styles.formInput} value={seo.ogTitle} onChange={(e) => setSeo("ogTitle", e.target.value)} />
        </label>
        <label className={styles.formLabel}>
          OG Image URL
          <input className={styles.formInput} value={seo.ogImage} onChange={(e) => setSeo("ogImage", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          OG Description
          <textarea className={styles.formTextarea} value={seo.ogDescription} onChange={(e) => setSeo("ogDescription", e.target.value)} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          CTA Title
          <input className={styles.formInput} value={seo.ctaTitle} onChange={(e) => setSeo("ctaTitle", e.target.value)} />
        </label>
      </div>
    </div>
  );
}
