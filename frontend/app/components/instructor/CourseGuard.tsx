"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInstructorCourses } from "@/app/lib/instructorApi";

export default function CourseGuard({ children }: { children: React.ReactNode }) {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    getInstructorCourses()
      .then((courses: any[]) => {
        if (cancelled) return;
        const ids = (courses || []).map((c: any) => String(c.id || c._id));
        setAllowed(ids.includes(String(classId)));
      })
      .catch(() => {
        if (!cancelled) setAllowed(false);
      });
    return () => {
      cancelled = true;
    };
  }, [classId]);

  useEffect(() => {
    if (allowed === false) router.replace("/instructor/assignments");
  }, [allowed, router]);

  if (allowed !== true) return null;
  return <>{children}</>;
}
