"use client";

import CourseGuard from "@/app/components/instructor/CourseGuard";
import EditAssignmentPage from "@/app/(dashboard)/admin/assignments/[classId]/[assignmentId]/edit/page";

export default function InstructorEditAssignment() {
  return (
    <CourseGuard>
      <EditAssignmentPage />
    </CourseGuard>
  );
}