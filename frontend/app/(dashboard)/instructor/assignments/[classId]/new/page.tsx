"use client";

import CourseGuard from "@/app/components/instructor/CourseGuard";
import NewAssignmentPage from "@/app/(dashboard)/admin/assignments/[classId]/new/page";

export default function InstructorNewAssignment() {
  return (
    <CourseGuard>
      <NewAssignmentPage />
    </CourseGuard>
  );
}