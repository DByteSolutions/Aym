"use client";

import { X, Mail, Phone, CalendarDays, Video, BookOpen, Clock } from "lucide-react";
import { Instructor, sortClassesByDateTime, formatClassDate } from "@/app/data/instructorsData";
import styles from "./InstructorDetailsModal.module.css";

interface Props {
  instructor: Instructor;
  onClose: () => void;
}

export default function InstructorDetailsModal({ instructor, onClose }: Props) {
  const sortedClasses = sortClassesByDateTime(instructor.classes);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = sortedClasses.filter((c) => c.date >= today);
  const past = sortedClasses.filter((c) => c.date < today);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <span className={styles.avatarLarge}>{initials(instructor.name)}</span>
            <div>
              <div className={styles.nameRow}>
                <h3 className={styles.instructorName}>{instructor.name}</h3>
                <span
                  className={`${styles.typeBadge} ${
                    instructor.type === "full-time" ? styles.typeFullTime : styles.typeGuest
                  }`}
                >
                  {instructor.type === "full-time" ? "Full-time" : "Guest"}
                </span>
              </div>
              <div className={styles.contactRow}>
                <span className={styles.contactItem}>
                  <Mail size={13} /> {instructor.email}
                </span>
                <span className={styles.contactItem}>
                  <Phone size={13} /> {instructor.mobile}
                </span>
                <span className={styles.contactItem}>
                  <CalendarDays size={13} /> Joined {instructor.joinedOn}
                </span>
              </div>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close" type="button">
            <X size={18} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.specSection}>
            <h4 className={styles.sectionTitle}>Specialization</h4>
            <div className={styles.specTagsLarge}>
              {instructor.specializations.map((s) => (
                <span key={s} className={styles.specTagLarge}>{s}</span>
              ))}
            </div>
          </div>

          {instructor.bio && (
            <div className={styles.bioSection}>
              <h4 className={styles.sectionTitle}>About</h4>
              <p className={styles.bioText}>{instructor.bio}</p>
            </div>
          )}

          <div className={styles.classesSection}>
            <h4 className={styles.sectionTitle}>
              Scheduled Classes ({instructor.classes.length})
            </h4>

            {sortedClasses.length === 0 ? (
              <p className={styles.emptyClasses}>No classes scheduled yet.</p>
            ) : (
              <>
                {upcoming.length > 0 && (
                  <div className={styles.classList}>
                    {upcoming.map((c) => (
                      <div key={c.id} className={styles.classCard}>
                        <div className={styles.classDateBox}>
                          <span className={styles.classDateDay}>
                            {new Date(c.date + "T00:00:00").getDate()}
                          </span>
                          <span className={styles.classDateMonth}>
                            {new Date(c.date + "T00:00:00").toLocaleDateString("en-IN", {
                              month: "short",
                            })}
                          </span>
                        </div>
                        <div className={styles.classInfo}>
                          <h5 className={styles.classTitle}>{c.title}</h5>
                          <p className={styles.classMeta}>
                            <BookOpen size={12} /> {c.courseName}
                          </p>
                          <p className={styles.classMeta}>
                            <Clock size={12} /> {c.startTime} – {c.endTime}
                          </p>
                        </div>
                        <span className={styles.liveTag}>
                          <Video size={11} /> Live
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {past.length > 0 && (
                  <>
                    <p className={styles.pastLabel}>Past classes</p>
                    <div className={styles.classList}>
                      {past.map((c) => (
                        <div key={c.id} className={`${styles.classCard} ${styles.classCardPast}`}>
                          <div className={styles.classDateBox}>
                            <span className={styles.classDateDay}>
                              {new Date(c.date + "T00:00:00").getDate()}
                            </span>
                            <span className={styles.classDateMonth}>
                              {new Date(c.date + "T00:00:00").toLocaleDateString("en-IN", {
                                month: "short",
                              })}
                            </span>
                          </div>
                          <div className={styles.classInfo}>
                            <h5 className={styles.classTitle}>{c.title}</h5>
                            <p className={styles.classMeta}>
                              <BookOpen size={12} /> {c.courseName}
                            </p>
                            <p className={styles.classMeta}>
                              <Clock size={12} /> {c.startTime} – {c.endTime}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}