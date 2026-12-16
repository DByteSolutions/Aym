export type StudentAccountStatus = "active" | "suspended" | "inactive" | "disabled";

export interface StudentLessonProgress {
  lessonId: string;
  moduleId: string;
  lessonTitle: string;
  moduleTitle: string;
  completed: boolean;
  completionDate?: string;
  lastAccessed?: string;
}

export interface StudentAssignmentSummary {
  totalAssignments: number;
  completed: number;
  pending: number;
  avgScore: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  sessionTitle: string;
  status: "present" | "absent" | "late";
}

export interface ActivityLogEntry {
  id: string;
  date: string;
  message: string;
}
