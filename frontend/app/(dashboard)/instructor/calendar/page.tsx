import { Suspense } from "react";
import InstructorClassCalendar from "@/app/components/instructor/InstructorClassCalendar";

export default function InstructorCalendarPage() {
  return (
    <Suspense fallback={null}>
      <InstructorClassCalendar />
    </Suspense>
  );
}
