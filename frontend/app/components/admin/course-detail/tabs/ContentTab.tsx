"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, PlayCircle } from "lucide-react";
import type { Course } from "@/app/types/CourseBuilder";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
}

export default function ContentTab({ course }: Props) {
  const [openModules, setOpenModules] = useState<Set<string>>(new Set(course.modules[0] ? [course.modules[0].id] : []));

  const toggle = (id: string) => {
    setOpenModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (course.modules.length === 0) {
    return (
      <div className={styles.panel}>
        <p className={styles.emptyState}>No modules added yet. Add modules from the course editor.</p>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      {course.modules.map((module) => {
        const isOpen = openModules.has(module.id);
        return (
          <div key={module.id} className={styles.moduleCard}>
            <button type="button" className={styles.moduleHead} onClick={() => toggle(module.id)}>
              <div className={styles.moduleHeadLeft}>
                <span className={styles.moduleNumber}>{module.moduleNumber}</span>
                <div>
                  <div className={styles.moduleTitle}>{module.title}</div>
                  <div className={styles.moduleMeta}>{module.lessons.length} lessons · {module.duration}</div>
                </div>
              </div>
              {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {isOpen && (
              <div className={styles.lessonList}>
                {module.lessons.map((lesson) => (
                  <div key={lesson.id} className={styles.lessonRow}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <PlayCircle size={14} color="#ff7a00" /> {lesson.title}
                    </span>
                    <span style={{ color: "#888" }}>{lesson.status === "published" ? "Published" : "Draft"}</span>
                  </div>
                ))}
                {module.lessons.length === 0 && <p className={styles.emptyState}>No lessons in this module yet.</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
