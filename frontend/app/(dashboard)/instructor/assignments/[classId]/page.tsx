"use client";

import CourseGuard from "@/app/components/instructor/CourseGuard";
import AdminCourseAssignmentsPage from "@/app/(dashboard)/admin/assignments/[classId]/page";

export default function InstructorCourseAssignmentsPage() {
  return (
    <CourseGuard>
      <AdminCourseAssignmentsPage />
    </CourseGuard>
  );
}
