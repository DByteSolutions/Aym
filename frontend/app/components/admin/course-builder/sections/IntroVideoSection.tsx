"use client";

import { Plus, Trash2 } from "lucide-react";
import type { IntroVideoSection as IntroVideoSectionType, CourseStatistic } from "@/app/types/CourseBuilder";
import StringListEditor from "../StringListEditor";
import MediaUpload from "../MediaUpload";
import styles from "./Section.module.css";

interface Props {
  value: IntroVideoSectionType;
  onChange: (value: IntroVideoSectionType) => void;
}

export default function IntroVideoSection({ value, onChange }: Props) {
  const set = <K extends keyof IntroVideoSectionType>(key: K, v: IntroVideoSectionType[K]) =>
    onChange({ ...value, [key]: v });

  const updateStat = (index: number, patch: Partial<CourseStatistic>) => {
    const next = value.courseStatistics.map((s, i) => (i === index ? { ...s, ...patch } : s));
    set("courseStatistics", next);
  };

  const addStat = () => {
    const stat: CourseStatistic = { id: `st${Date.now()}`, icon: "star", value: "", title: "", description: "" };
    set("courseStatistics", [...value.courseStatistics, stat]);
  };

  const removeStat = (index: number) => {
    set("courseStatistics", value.courseStatistics.filter((_, i) => i !== index));
  };

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Introduction & Video</h3>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Introduction Heading
          <input className={styles.formInput} value={value.introHeading} onChange={(e) => set("introHeading", e.target.value)} />
        </label>
      </div>

      <StringListEditor
        label="Introduction Paragraph"
        items={value.introParagraphs}
        onChange={(v) => set("introParagraphs", v)}
        placeholder="Paragraph text"
      />

      <div className={styles.formRow2}>
        <MediaUpload label="Course Video" type="video" value={value.videoUrl} onChange={(url) => set("videoUrl", url)} />
        <MediaUpload label="Video Thumbnail" type="image" value={value.videoThumbnail} onChange={(url) => set("videoThumbnail", url)} />
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Video Badge
          <input className={styles.formInput} value={value.videoBadge} onChange={(e) => set("videoBadge", e.target.value)} />
        </label>
      </div>

      <div className={styles.repeatCard}>
        <div className={styles.repeatCardHeader}>
          <span className={styles.repeatCardLabel}>Course Statistics</span>
        </div>
        <div className={styles.repeatList}>
          {value.courseStatistics.map((stat, i) => (
            <div key={stat.id} className={styles.repeatCard}>
              <div className={styles.repeatCardHeader}>
                <span className={styles.repeatCardLabel}>Statistic {i + 1}</span>
                <button type="button" className={`${styles.iconBtn} ${styles.iconBtnDanger}`} onClick={() => removeStat(i)} aria-label="Remove statistic">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className={styles.formRow2}>
                <label className={styles.formLabel}>
                  Icon (lucide name)
                  <input className={styles.formInput} value={stat.icon} onChange={(e) => updateStat(i, { icon: e.target.value })} />
                </label>
                <label className={styles.formLabel}>
                  Value
                  <input className={styles.formInput} value={stat.value} onChange={(e) => updateStat(i, { value: e.target.value })} />
                </label>
              </div>
              <div className={styles.formRow2}>
                <label className={styles.formLabel}>
                  Title
                  <input className={styles.formInput} value={stat.title} onChange={(e) => updateStat(i, { title: e.target.value })} />
                </label>
                <label className={styles.formLabel}>
                  Description
                  <input className={styles.formInput} value={stat.description} onChange={(e) => updateStat(i, { description: e.target.value })} />
                </label>
              </div>
            </div>
          ))}
        </div>
        <button type="button" className={styles.addBtn} onClick={addStat}>
          <Plus size={14} /> Add Statistic
        </button>
      </div>
    </div>
  );
}
