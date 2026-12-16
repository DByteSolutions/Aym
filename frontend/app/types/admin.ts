export interface DashboardStat {
  id: string;
  label: string;
  value: string | number;
  icon:
    | "courses"
    | "students"
    | "earnings"
    | "instructors"
    | "completion"
    | "batches"
    | "free"
    | "underReview"
    | "revisionRequired";
  trend?: {
    value: number;
    direction: "up" | "down";
  };
}

export interface AssignmentActivity {
  submittedToday: number;
  pendingReview: number;
  revisionRequired: number;
  completedToday: number;
}

export interface RecentEnrollment {
  id: string;
  studentName: string;
  courseTitle: string;
  enrolledOn: string;
  amount: number;
  status: "paid" | "pending" | "refunded";
}

export interface TopCourse {
  id: string;
  title: string;
  thumbnail: string;
  studentsCount: number;
  earnings: number;
  rating: number;
}

export interface FreeCourse {
  id: string;
  title: string;
  thumbnail: string;
  studentsCount: number;
  conversionRate: number;
}

export interface PendingAssignment {
  id: string;
  studentName: string;
  assignmentTitle: string;
  courseTitle: string;
  submittedOn: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: "live-class" | "deadline" | "batch-start";
}

export interface AdminActivity {
  id: string;
  message: string;
  time: string;
  type: "enrollment" | "completion" | "payment" | "instructor" | "review" | "free";
}