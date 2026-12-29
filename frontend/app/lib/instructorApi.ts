import { api, fetchMe, refreshSession, type AuthUser } from "@/app/lib/roleAuth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });
  if (res.status === 401 && (await refreshSession())) {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    const err = new Error(data.message || "Something went wrong") as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export interface InstructorDashboard {
  courses: any[];
  totalCourses: number;
  totalStudents: number;
  upcomingClasses: number;
  classesToday: number;
  assignmentsCreated: number;
  underReview: number;
  revisionRequired: number;
  submittedToday: number;
  completedToday: number;
  pendingReviews: {
    id: string;
    student: string;
    studentId: string;
    title: string;
    assignmentId: string;
    course: string;
    submittedOn: string;
  }[];
  upcomingMeetings: {
    id: string;
    title: string;
    courseName: string;
    scheduledAt: string;
    platform: string;
    joinUrl: string;
    durationMinutes: number;
  }[];
}

export const getInstructorDashboard = () =>
  request<InstructorDashboard & { data?: InstructorDashboard }>("/instructor/dashboard").then(
    (r) => (r.data ?? r) as InstructorDashboard
  );

export const getInstructorCourses = () =>
  request<{ courses?: any[]; data?: { courses: any[] } }>("/instructor/courses").then(
    (r) => r.courses ?? r.data?.courses ?? []
  );

export const getInstructorStudents = () =>
  request<{ students?: any[]; data?: { students: any[] } }>("/instructor/students").then(
    (r) => r.students ?? r.data?.students ?? []
  );

export interface InstructorMeeting {
  id: string;
  title: string;
  description?: string;
  courseId?: string;
  courseTitle?: string;
  courseName?: string;
  level?: string;
  platform?: string;
  joinUrl?: string;
  meetingId?: string;
  passcode?: string;
  scheduledAt?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes?: number;
  instructor?: string;
  instructorName?: string;
  instructorResponse?: "pending" | "accepted" | "declined" | string;
  adminApproval?: "pending" | "approved" | "rejected" | string;
  status?: string;
}

export const getInstructorMeetings = () =>
  request<{ meetings?: InstructorMeeting[]; data?: { meetings: InstructorMeeting[] } }>("/instructor/meetings").then(
    (r) => r.meetings ?? r.data?.meetings ?? []
  );

export const createInstructorMeeting = (payload: Record<string, any>) =>
  request<InstructorMeeting & { data?: InstructorMeeting }>("/instructor/meetings", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const updateInstructorMeeting = (id: string, payload: Record<string, any>) =>
  request<InstructorMeeting & { data?: InstructorMeeting }>(`/instructor/meetings/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const deleteInstructorMeeting = (id: string) =>
  request(`/instructor/meetings/${id}`, { method: "DELETE" });

export const respondToInstructorMeeting = (id: string, action: "accept" | "decline") =>
  request<{ data?: { instructorResponse: string } }>(`/instructor/meetings/${id}/${action}`, {
    method: "POST",
  }).then((r) => (r.data ?? r) as any);

export interface InstructorAssignment {
  id: string;
  title: string;
  description?: string;
  courseId?: string;
  courseTitle?: string;
  questions?: any[];
  dueDate?: string | null;
  status?: string;
  maxScore?: number;
  [key: string]: any;
}

export const getInstructorAssignments = (params: Record<string, string | undefined> = {}) => {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v)) as Record<string, string>
  ).toString();
  return request<{ assignments?: InstructorAssignment[]; data?: { assignments: InstructorAssignment[] } }>(
    `/instructor/assignments${qs ? `?${qs}` : ""}`
  ).then((r) => r.assignments ?? r.data?.assignments ?? []);
};

export const getInstructorAssignment = (id: string) =>
  request<InstructorAssignment & { data?: InstructorAssignment }>(`/instructor/assignments/${id}`).then(
    (r) => (r.data ?? r) as InstructorAssignment
  );

export const createInstructorAssignment = (courseId: string, payload: Record<string, any>) =>
  request<InstructorAssignment & { data?: InstructorAssignment }>(`/instructor/courses/${courseId}/assignments`, {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const updateInstructorAssignment = (id: string, payload: Record<string, any>) =>
  request<InstructorAssignment & { data?: InstructorAssignment }>(`/instructor/assignments/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const deleteInstructorAssignment = (id: string) =>
  request(`/instructor/assignments/${id}`, { method: "DELETE" });

export interface InstructorSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  attemptNumber: number;
  submissionText?: string;
  fileName?: string;
  fileUrl?: string;
  submittedAt?: string;
  score?: number | null;
  grade?: string;
  instructorFeedback?: string;
  revisionReason?: string;
  reviewStatus: string;
  answers?: any[];
  mcqScore?: number | null;
  [key: string]: any;
}

export const getInstructorSubmissions = (params: Record<string, string | undefined> = {}) => {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v)) as Record<string, string>
  ).toString();
  return request<{ submissions?: InstructorSubmission[]; data?: { submissions: InstructorSubmission[] } }>(
    `/instructor/submissions${qs ? `?${qs}` : ""}`
  ).then((r) => r.submissions ?? r.data?.submissions ?? []);
};

export const reviewInstructorSubmission = (
  id: string,
  payload: Record<string, any>
) =>
  request<InstructorSubmission & { data?: InstructorSubmission }>(`/instructor/submissions/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

/* ---------------- role-aware helpers for shared pages ---------------- */

let cachedUser: AuthUser | null | undefined;

export async function getCurrentRole(): Promise<AuthUser["role"] | null> {
  if (cachedUser !== undefined) return cachedUser?.role ?? null;
  cachedUser = await fetchMe();
  return cachedUser?.role ?? null;
}

// Base path prefix for assignment/class pages depending on the logged-in role
export async function assignmentsBase(): Promise<string> {
  const role = await getCurrentRole();
  return role === "instructor" ? "/instructor" : "/admin";
}
