"use client";

import { useParams } from "next/navigation";
import CourseDetailContent from "@/app/components/courseDetail/CourseDetailContent";

export default function PublicCourseDetailPage() {
  const params = useParams<{ id: string }>();
  return <CourseDetailContent id={params.id} basePath="/course" />;
}
