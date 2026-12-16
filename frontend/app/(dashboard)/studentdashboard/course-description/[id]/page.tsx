// File location: app/(dashboard)/studentdashboard/course-description/[id]/page.tsx
// Stays inside the (dashboard) route group, so it keeps the LMS sidebar.
// URL: /studentdashboard/course-description/[id]

"use client";

import { useParams } from "next/navigation";
import CourseDetailContent from "@/app/components/courseDetail/CourseDetailContent";

export default function DashboardCourseDetailPage() {
  const params = useParams<{ id: string }>();
  return <CourseDetailContent id={params.id} basePath="/studentdashboard/course-description" />;
}
