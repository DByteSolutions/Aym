// Deterministic mock-data derivation helpers for the student course-progress
// drill-down. Since we don't seed exhaustive per-lesson progress records for
// every enrollment, we derive a plausible progress picture from the course's
// module/lesson structure plus the enrollment's aggregate counters. This keeps
// output stable across renders (no Math.random) and API-ready to swap for a
// real per-lesson progress table later.

import type { Course } from "@/app/types/CourseBuilder";
import type { CourseEnrollment } from "@/app/data/studentsData";
import type { StudentLessonProgress, AttendanceRecord, ActivityLogEntry } from "@/app/types/Student";
import type { AssignmentSubmissionRecord } from "@/app/types/AssignmentAdmin";

export function deriveLessonProgress(course: Course, enrollment: CourseEnrollment): StudentLessonProgress[] {
  if (enrollment.lessonProgress && enrollment.lessonProgress.length > 0) {
    return enrollment.lessonProgress;
  }
  const allLessons = course.modules.flatMap((m) => m.lessons.map((l) => ({ module: m, lesson: l })));
  const completedCount = enrollment.completedLessons ?? Math.round((enrollment.progress / 100) * allLessons.length);

  return allLessons.map(({ module, lesson }, index) => {
    const completed = index < completedCount;
    return {
      lessonId: lesson.id,
      moduleId: module.id,
      lessonTitle: lesson.title,
      moduleTitle: module.title,
      completed,
      completionDate: completed ? enrollment.enrolledOn : undefined,
      lastAccessed: completed || index === completedCount ? enrollment.enrolledOn : undefined,
    };
  });
}

export function deriveAttendance(course: Course, enrollment: CourseEnrollment): AttendanceRecord[] {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const completedCount = enrollment.completedLessons ?? Math.round((enrollment.progress / 100) * allLessons.length);

  return allLessons.slice(0, Math.max(completedCount, 1)).map((lesson, index) => ({
    id: `att-${enrollment.id}-${lesson.id}`,
    date: enrollment.enrolledOn,
    sessionTitle: lesson.title,
    status: index === completedCount - 1 && enrollment.status === "in-progress" ? "late" : "present",
  }));
}

export function deriveActivity(
  enrollment: CourseEnrollment,
  courseSubmissions: AssignmentSubmissionRecord[]
): ActivityLogEntry[] {
  const entries: ActivityLogEntry[] = [
    { id: `act-${enrollment.id}-enroll`, date: enrollment.enrolledOn, message: `Enrolled in ${enrollment.courseName}` },
  ];

  courseSubmissions
    .filter((s) => s.submittedAt)
    .forEach((s) => {
      entries.push({
        id: `act-${s.id}`,
        date: s.submittedAt as string,
        message: `Submitted assignment (attempt ${s.attemptNumber})`,
      });
    });

  if (enrollment.status === "completed") {
    entries.push({ id: `act-${enrollment.id}-complete`, date: enrollment.enrolledOn, message: `Completed ${enrollment.courseName}` });
  }

  return entries.sort((a, b) => a.date.localeCompare(b.date));
}
