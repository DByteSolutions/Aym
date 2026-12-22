"use client";

import type { Course } from "@/app/types/CourseBuilder";
import MediaUpload from "../MediaUpload";
import styles from "./Section.module.css";

interface Props {
  course: Course;
  onChange: (patch: Partial<Course>) => void;
}

export default function BasicInfoSection({ course, onChange }: Props) {
  const isFree = course.courseType === "free";

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Course Basic Information</h3>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Course Name
          <input
            className={styles.formInput}
            value={course.courseName}
            onChange={(e) => onChange({ courseName: e.target.value })}
          />
        </label>
        <label className={styles.formLabel}>
          Course Slug
          <input className={styles.formInput} value={course.slug} onChange={(e) => onChange({ slug: e.target.value })} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Course Type
          <select
            className={styles.formSelect}
            value={course.courseType}
            onChange={(e) => onChange({ courseType: e.target.value as Course["courseType"] })}
          >
            <option value="paid">Paid</option>
            <option value="free">Free</option>
          </select>
        </label>
        <label className={styles.formLabel}>
          Course Status
          <select
            className={styles.formSelect}
            value={course.status}
            onChange={(e) => onChange({ status: e.target.value as Course["status"] })}
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <label className={styles.formLabel}>
          Course Category
          <input className={styles.formInput} value={course.category} onChange={(e) => onChange({ category: e.target.value })} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Course Level
          <input className={styles.formInput} value={course.level} onChange={(e) => onChange({ level: e.target.value })} />
        </label>
        <label className={styles.formLabel}>
          Course Duration
          <input className={styles.formInput} value={course.duration} onChange={(e) => onChange({ duration: e.target.value })} />
        </label>
        <label className={styles.formLabel}>
          Certification
          <input className={styles.formInput} value={course.certification} onChange={(e) => onChange({ certification: e.target.value })} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Yoga Style
          <input className={styles.formInput} value={course.yogaStyle} onChange={(e) => onChange({ yogaStyle: e.target.value })} />
        </label>
        <label className={styles.formLabel}>
          Language
          <input className={styles.formInput} value={course.language} onChange={(e) => onChange({ language: e.target.value })} />
        </label>
      </div>

      <div className={styles.formRow2}>
        <MediaUpload
          label="Course Thumbnail (Feature Image)"
          type="image"
          value={course.thumbnail}
          onChange={(url) => onChange({ thumbnail: url })}
        />
        <MediaUpload
          label="Hero Image"
          type="image"
          value={course.heroImage}
          onChange={(url) => onChange({ heroImage: url })}
        />
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Hero Image Alt Text
          <input className={styles.formInput} value={course.heroImageAlt} onChange={(e) => onChange({ heroImageAlt: e.target.value })} />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Short Description
          <textarea
            className={styles.formTextarea}
            value={course.shortDescription}
            onChange={(e) => onChange({ shortDescription: e.target.value })}
          />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Full Description
          <textarea
            className={styles.formTextarea}
            value={course.fullDescription}
            onChange={(e) => onChange({ fullDescription: e.target.value })}
            rows={5}
          />
        </label>
      </div>

      <div className={styles.formRow}>
        <label className={styles.formLabel}>
          Instructor Name
          <input className={styles.formInput} value={course.instructorName} onChange={(e) => onChange({ instructorName: e.target.value })} />
        </label>
      </div>

      <div className={styles.formRow3}>
        <label className={styles.formLabel}>
          Delivery Mode
          <select
            className={styles.formInput}
            value={course.deliveryMode || "residential"}
            onChange={(e) => onChange({ deliveryMode: e.target.value as any })}
          >
            <option value="residential">Residential</option>
            <option value="live-online">Live Online</option>
            <option value="recorded">Recorded</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </label>
        <label className={styles.formLabel}>
          Location
          <input
            className={styles.formInput}
            value={course.location || ""}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="Rishikesh, India"
          />
        </label>
        <label className={styles.formLabel}>
          Total Hours
          <input
            type="number"
            className={styles.formInput}
            value={course.totalHours ?? 0}
            onChange={(e) => onChange({ totalHours: Number(e.target.value) })}
          />
        </label>
      </div>

      <div className={styles.formRow2}>
        <label className={styles.formLabel}>
          Eligibility Requirements
          <input
            className={styles.formInput}
            value={course.eligibility || ""}
            onChange={(e) => onChange({ eligibility: e.target.value })}
            placeholder="Open to all levels / 200h prerequisite"
          />
        </label>
        <label className={styles.formLabel}>
          Official Source URL
          <input
            className={styles.formInput}
            value={course.sourceUrl || ""}
            onChange={(e) => onChange({ sourceUrl: e.target.value })}
            placeholder="https://www.indianyogaassociation.com/..."
          />
        </label>
      </div>

      {isFree ? (
        <p className={styles.disabledNote}>Course Type is Free — price is locked at 0 and payment fields are hidden.</p>
      ) : (
        <div className={styles.formRow3}>
          <label className={styles.formLabel}>
            Old Price
            <input
              type="number"
              className={styles.formInput}
              value={course.price.oldPrice}
              onChange={(e) => onChange({ price: { ...course.price, oldPrice: Number(e.target.value) } })}
            />
          </label>
          <label className={styles.formLabel}>
            New Price
            <input
              type="number"
              className={styles.formInput}
              value={course.price.newPrice}
              onChange={(e) => onChange({ price: { ...course.price, newPrice: Number(e.target.value) } })}
            />
          </label>
          <label className={styles.formLabel}>
            Currency
            <input
              className={styles.formInput}
              value={course.price.currency}
              onChange={(e) => onChange({ price: { ...course.price, currency: e.target.value } })}
            />
          </label>
        </div>
      )}
    </div>
  );
}
