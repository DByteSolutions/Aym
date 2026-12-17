"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Course, CourseType } from "@/app/types/CourseBuilder";
import { makeEmptyCourse } from "@/app/data/mockCourses";
import Button from "@/app/components/ui/Button";
import HeroCardSection from "./sections/HeroCardSection";
import BasicInfoSection from "./sections/BasicInfoSection";
import IntroVideoSection from "./sections/IntroVideoSection";
import AimsOverviewSection from "./sections/AimsOverviewSection";
import DatesFeesSection from "./sections/DatesFeesSection";
import SyllabusSection from "./sections/SyllabusSection";
import AshtangaHathaSection from "./sections/AshtangaHathaSection";
import ProgramsSection from "./sections/ProgramsSection";
import FaqSeoSection from "./sections/FaqSeoSection";
import styles from "./CourseBuilderForm.module.css";

interface Props {
  initialData?: Course;
  courseType: CourseType;
  onSubmit: (course: Course) => void;
  saving?: boolean;
}

const STEPS = [
  { id: "basic", label: "Basic Information" },
  { id: "hero", label: "Hero & Course Card" },
  { id: "intro", label: "Introduction & Video" },
  { id: "aims", label: "Aims & Overview" },
  { id: "dates", label: "Dates & Fee Inclusions" },
  { id: "syllabus", label: "Syllabus & Modules" },
  { id: "ashtangaHatha", label: "Ashtanga & Hatha Yoga" },
  { id: "programs", label: "Programs" },
  { id: "faqSeo", label: "FAQ & SEO Settings" },
] as const;

export default function CourseBuilderForm({ initialData, courseType, onSubmit, saving = false }: Props) {
  const router = useRouter();
  const [course, setCourse] = useState<Course>(() => initialData ?? makeEmptyCourse(courseType));
  const [activeStep, setActiveStep] = useState<string>("basic");

  const patch = (p: Partial<Course>) => setCourse((c) => ({ ...c, ...p }));

  const handleSave = (status: Course["status"]) => {
    const now = new Date().toISOString().slice(0, 10);
    onSubmit({ ...course, status, updatedAt: now });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.layout}>
        <nav className={styles.stepNav} aria-label="Course builder sections">
          {STEPS.map((step, i) => (
            <button
              key={step.id}
              type="button"
              className={`${styles.step} ${activeStep === step.id ? styles.stepActive : ""}`}
              onClick={() => setActiveStep(step.id)}
            >
              <span className={styles.stepIndex}>{i + 1}</span>
              {step.label}
            </button>
          ))}
        </nav>

        <div className={styles.panel}>
          {activeStep === "basic" && <BasicInfoSection course={course} onChange={patch} />}
          {activeStep === "hero" && <HeroCardSection value={course.hero} onChange={(hero) => patch({ hero })} />}
          {activeStep === "intro" && <IntroVideoSection value={course.intro} onChange={(intro) => patch({ intro })} />}
          {activeStep === "aims" && <AimsOverviewSection value={course.aims} onChange={(aims) => patch({ aims })} />}
          {activeStep === "dates" && (
            <DatesFeesSection
              value={course.dates}
              onChange={(dates) => patch({ dates })}
              courseType={course.courseType}
              course={course}
              onPatchCourse={patch}
            />
          )}
          {activeStep === "syllabus" && (
            <SyllabusSection courseId={course.id} modules={course.modules} onChange={(modules) => patch({ modules })} />
          )}
          {activeStep === "ashtangaHatha" && (
            <AshtangaHathaSection value={course.ashtangaHatha} onChange={(ashtangaHatha) => patch({ ashtangaHatha })} />
          )}
          {activeStep === "programs" && <ProgramsSection value={course.programs} onChange={(programs) => patch({ programs })} />}
          {activeStep === "faqSeo" && (
            <FaqSeoSection
              faq={course.faq}
              seo={course.seo}
              onFaqChange={(faq) => patch({ faq })}
              onSeoChange={(seo) => patch({ seo })}
            />
          )}
        </div>
      </div>

      <div className={styles.footer}>
        <Button variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button variant="outline" onClick={() => handleSave("archived")} disabled={saving}>
          Archive
        </Button>
        <Button variant="outline" onClick={() => handleSave("draft")} disabled={saving}>
          {saving ? "Saving…" : "Save Draft"}
        </Button>
        <Button variant="primary" onClick={() => handleSave("active")} disabled={saving}>
          {saving ? "Saving…" : "Publish"}
        </Button>
      </div>
    </div>
  );
}
