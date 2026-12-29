import { Suspense } from "react";
import AdminClassCalendar from "@/app/components/admin/AdminClassCalendar";

export default function AdminCalendarPage() {
  return (
    <Suspense fallback={null}>
      <AdminClassCalendar />
    </Suspense>
  );
}
