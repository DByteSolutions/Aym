export type SubmissionType = "file" | "text" | "file+text";
export type AdminAssignmentStatus = "draft" | "published" | "closed";

export type SubmissionReviewStatus =
  | "not-submitted"
  | "submitted"
  | "under-review"
  | "approved"
  | "revision-required"
  | "resubmitted"
  | "completed";

export type PerformanceStatus =
  | "on-track"
  | "needs-attention"
  | "assignment-pending"
  | "revision-required"
  | "course-completed";

export interface AdminAssignment {
  id: string;
  title: string;
  courseId: string;
  moduleId: string;
  lessonId?: string;
  description: string;
  instructions: string;
  attachmentName?: string;
  dueDate: string;
  maxScore: number;
  passingScore: number;
  submissionType: SubmissionType;
  allowResubmission: boolean;
  maxAttempts: number;
  status: AdminAssignmentStatus;
}

export interface AssignmentSubmissionRecord {
  id: string;
  assignmentId: string;
  studentId: string;
  courseId: string;
  moduleId: string;
  attemptNumber: number;
  submittedFileName?: string;
  submissionText?: string;
  submittedAt?: string;
  assignedDate: string;
  dueDate: string;
  score?: number;
  grade?: string;
  instructorFeedback?: string;
  revisionReason?: string;
  reviewStatus: SubmissionReviewStatus;
}

export interface AssignmentAnalytics {
  assignmentId: string;
  totalAssigned: number;
  totalSubmitted: number;
  pending: number;
  underReview: number;
  approved: number;
  revisionRequired: number;
  averageScore: number;
  passRate: number;
}

export interface StudentPerformance {
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  progress: number;
  assignmentCompletion: number;
  avgScore: number;
  pendingAssignments: number;
  revisionRequired: number;
  lastActivity: string;
  performanceStatus: PerformanceStatus;
}
