import type { Instructor, InstructorType } from "@/app/data/instructorsData";
import { refreshSession } from "@/app/lib/roleAuth";
import type { Student } from "@/app/data/studentsData";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export interface CourseOption {
  id: string;
  title: string;
}

export interface InstructorCredentials {
  email: string;
  password: string;
}

export interface CreateInstructorPayload {
  name: string;
  email: string;
  mobile: string;
  type: InstructorType;
  specializations: string[];
  bio: string;
  courseIds: string[];
  password?: string;
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include", // send the login cookie
    headers: { "Content-Type": "application/json" },
  });
  if (res.status === 401) {
    if (await refreshSession()) {
      res = await fetch(`${API_BASE}${path}`, {
        ...init,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.success === false) {
    throw new ApiError(data.message || "Something went wrong", res.status, data.errors);
  }
  return data as T;
}

export const getCourses = () =>
  request<{ courses: any[] }>("/admin/courses").then((r) =>
    (r.courses || []).map((c: any) => ({
      id: c.id,
      title: c.courseName || c.title || "",
    }))
  );

export const getInstructors = () =>
  request<{ instructors: Instructor[] }>("/admin/instructors").then((r) => r.instructors);

export const createInstructor = (payload: CreateInstructorPayload) =>
  request<{ instructor: Instructor; credentials: InstructorCredentials }>(
    "/admin/instructors",
    { method: "POST", body: JSON.stringify(payload) }
  );

export const deleteInstructor = (id: string) =>
  request<{ message: string }>(`/admin/instructors/${id}`, { method: "DELETE" });

/* ---------------- students ---------------- */
export const getStudents = (search = "") =>
  request<{ students: Student[]; total: number }>(
    `/admin/students?limit=100${search ? `&search=${encodeURIComponent(search)}` : ""}`
  ).then((r) => r.students);

export const deleteStudent = (id: string) =>
  request<{ message: string }>(`/admin/students/${id}`, { method: "DELETE" });

export const updateStudentStatus = (id: string, status: "active" | "disabled") =>
  request<{ data: { accountStatus: string } }>(`/admin/students/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const exportPaymentsCsv = async (params: Record<string, string | undefined> = {}) => {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v)) as Record<string, string>
  ).toString();
  const res = await fetch(`${API_BASE}/admin/payments/export${qs ? `?${qs}` : ""}`, {
    credentials: "include",
  });
  if (!res.ok) throw new ApiError("Export failed", res.status);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "payments.csv";
  a.click();
  URL.revokeObjectURL(url);
};

export interface PaymentExportRow {
  date: string;
  student: string;
  email: string;
  course: string;
  gateway: string;
  amount: number | string;
  currency: string;
  status: string;
  transactionId: string;
}

export const fetchPaymentExportRows = async (
  params: Record<string, string | undefined> = {}
): Promise<PaymentExportRow[]> => {
  const qs = new URLSearchParams({ format: "json" });
  for (const [k, v] of Object.entries(params)) {
    if (v) qs.set(k, v);
  }
  const res = await fetch(`${API_BASE}/admin/payments/export?${qs}`, {
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new ApiError(data.message || "Export failed", res.status);
  }
  return data.rows || [];
};

/* ---------------- dashboard ---------------- */
export interface AdminDashboard {
  stats: {
    totalCourses: number;
    freeCourses: number;
    totalStudents: number;
    totalInstructors: number;
    totalEarnings: number;
    avgCompletion: number;
    activeBatches: number;
    freeToPaidRate: number;
    pendingReviews: number;
    assignmentsUnderReview: number;
    revisionRequired: number;
  };
  recentEnrollments: {
    id: string;
    studentName: string;
    courseTitle: string;
    enrolledOn: string;
    amount: number;
    status: "paid" | "pending" | "refunded";
  }[];
  topCourses: { _id: string; title: string; thumbnail?: string }[];
  freeCoursesList: { _id: string; title: string; thumbnail?: string }[];
  pendingAssignments: unknown[];
  upcomingEvents: unknown[];
  activity: { id: string; message: string; time: string; type: string }[];
}

export const getDashboard = () =>
  request<{ data: AdminDashboard }>("/admin/dashboard").then((r) => (r.data ?? r) as any);

/* ---------------- courses ---------------- */
export interface AdminCourse {
  _id: string;
  title: string;
  slug?: string;
  courseType: "paid" | "free";
  status: "draft" | "active" | "inactive";
  category?: string;
  description?: string;
  price?: number;
  thumbnail?: string;
  level?: string;
  duration?: string;
  language?: string;
  instructor?: { _id: string; name: string } | string | null;
  createdAt?: string;
}

// The API returns the public course JSON shape (id/courseName/price.newPrice);
// normalize it into the AdminCourse shape the admin UI expects.
const normalizeCourse = (c: any): AdminCourse => ({
  ...c,
  _id: c._id || c.id,
  title: c.title || c.courseName || "",
  price: typeof c.price === "number" ? c.price : c.price?.newPrice ?? 0,
  instructor:
    c.instructor && typeof c.instructor === "object"
      ? c.instructor
      : c.instructorName
        ? { _id: "", name: c.instructorName }
        : c.instructor,
});

const normalizeCourseList = (list: any[]): AdminCourse[] =>
  (list || []).map(normalizeCourse);

export const getAdminCourses = async (courseType?: "paid" | "free") => {
  const r = await request<{ courses: any[] }>(
    `/admin/courses${courseType ? `?type=${courseType}` : ""}`
  );
  return normalizeCourseList(r.courses);
};

export const getAdminCourse = async (id: string) => {
  const r = await request<{ course: any }>(`/admin/courses/${id}`);
  return normalizeCourse(r.course);
};

export const updateAdminCourse = (id: string, payload: Record<string, any>) =>
  request<{ course: any }>(`/admin/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const createAdminCourse = (payload: Partial<AdminCourse> & { title: string }) =>
  request<{ course: AdminCourse }>("/admin/courses", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const deleteAdminCourse = (id: string) =>
  request<{ message: string }>(`/admin/courses/${id}`, { method: "DELETE" });
/* ---------------- payments ---------------- */

export interface AdminPayment {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  courseId: string;
  courseTitle: string;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  orderId: string;
  paymentId: string;
  paidAt: string | null;
  createdAt: string;
}

export const getAdminPayments = (params: Record<string, string | number | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const qs = sp.toString();
  return request<{ payments: AdminPayment[]; total: number }>(
    `/admin/payments${qs ? `?${qs}` : ""}`
  );
};

/* ---------------- meetings ---------------- */

export interface AdminMeeting {
  id: string;
  title: string;
  description?: string;
  courseId?: string;
  courseTitle?: string;
  instructorId?: string;
  instructorResponse?: "pending" | "accepted" | "declined" | string;
  adminApproval?: "pending" | "approved" | "rejected" | string;
  startDateTime?: string;
  endDateTime?: string;
  platform?: string;
  meetingUrl?: string;
  status?: string;
  [key: string]: any;
}

export const getAdminMeetings = (params: Record<string, string | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return request<{ meetings: AdminMeeting[] }>(
    `/admin/meetings${qs ? `?${qs}` : ""}`
  ).then((r) => r.meetings ?? []);
};

export const createAdminMeeting = (payload: Record<string, any>) =>
  request<{ data?: AdminMeeting }>("/admin/meetings", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const updateAdminMeeting = (id: string, payload: Record<string, any>) =>
  request<{ data?: AdminMeeting }>(`/admin/meetings/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const deleteAdminMeeting = (id: string) =>
  request<{ message: string }>(`/admin/meetings/${id}`, { method: "DELETE" });

export const approveAdminMeeting = (id: string) =>
  request<{ data?: AdminMeeting }>(`/admin/meetings/${id}/approve`, { method: "POST" }).then(
    (r) => (r.data ?? r) as any
  );

export const rejectAdminMeeting = (id: string) =>
  request<{ data?: AdminMeeting }>(`/admin/meetings/${id}/reject`, { method: "POST" }).then(
    (r) => (r.data ?? r) as any
  );

/* ---------------- assignments ---------------- */

export interface AdminAssignment {
  id: string;
  title: string;
  description?: string;
  instructions?: string;
  courseId: string;
  courseTitle?: string;
  moduleId?: string;
  moduleTitle?: string;
  stats?: {
    totalStudents: number;
    submitted: number;
    pending: number;
    underReview: number;
    revisionRequired: number;
    avgScore: number | null;
  };
  lessonId?: string;
  dueDate?: string | null;
  maxScore?: number;
  passingScore?: number;
  submissionType?: string;
  allowResubmission?: boolean;
  maxAttempts?: number;
  status?: string;
  questions?: any[];
  [key: string]: any;
}

export const getAdminAssignments = (params: Record<string, string | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return request<{ assignments: AdminAssignment[] }>(
    `/admin/assignments${qs ? `?${qs}` : ""}`
  ).then((r) => r.assignments ?? []);
};

export const getAdminAssignment = (id: string) =>
  request<{ data?: AdminAssignment }>(`/admin/assignments/${id}`).then((r) => (r.data ?? r) as any);

export const createAdminAssignment = (payload: Record<string, any>) =>
  request<{ data?: AdminAssignment }>("/admin/assignments", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const updateAdminAssignment = (id: string, payload: Record<string, any>) =>
  request<{ data?: AdminAssignment }>(`/admin/assignments/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const deleteAdminAssignmentApi = (id: string) =>
  request<{ message: string }>(`/admin/assignments/${id}`, { method: "DELETE" });

export interface AdminSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  courseId?: string;
  courseTitle?: string;
  attemptNumber?: number;
  submissionText?: string;
  fileName?: string;
  fileUrl?: string;
  submittedAt?: string;
  score?: number | null;
  grade?: string;
  instructorFeedback?: string;
  revisionReason?: string;
  reviewStatus?: string;
  answers?: { questionId: string; mcqAnswer?: number; textAnswer?: string }[];
  mcqScore?: number | null;
  [key: string]: any;
}

export const getAdminSubmissions = (params: Record<string, string | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return request<{ submissions: AdminSubmission[] }>(
    `/admin/submissions${qs ? `?${qs}` : ""}`
  ).then((r) => r.submissions ?? []);
};

export const getAdminSubmission = (id: string) =>
  request<{ data?: AdminSubmission }>(`/admin/submissions/${id}`).then((r) => (r.data ?? r) as any);

export const reviewAdminSubmission = (
  id: string,
  payload: { score?: number; grade?: string; feedback?: string; revisionReason?: string; reviewStatus?: string }
) =>
  request<{ data?: AdminSubmission }>(`/admin/submissions/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const getAssignmentAnalytics = (id: string) =>
  request<{ data?: any }>(`/admin/assignments/${id}/analytics`).then((r) => (r.data ?? r) as any);

/* ---------------- blogs ---------------- */

export interface AdminBlog {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  thumbnail?: string;
  category?: string;
  authorName?: string;
  authorBio?: string;
  authorImage?: string;
  tags?: string[];
  status?: string;
  publishedAt?: string | null;
  [key: string]: any;
}

export const getAdminBlogs = (params: Record<string, string | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return request<{ data?: { blogs?: AdminBlog[] } }>(
    `/admin/blogs${qs ? `?${qs}` : ""}`
  ).then((r) => r.data?.blogs ?? []);
};

export const getAdminBlog = (id: string) =>
  request<{ data?: AdminBlog }>(`/admin/blogs/${id}`).then((r) => (r.data ?? r) as any);

export const createAdminBlog = (payload: Record<string, any>) =>
  request<{ data?: AdminBlog }>("/admin/blogs", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const updateAdminBlog = (id: string, payload: Record<string, any>) =>
  request<{ data?: AdminBlog }>(`/admin/blogs/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const deleteAdminBlog = (id: string) =>
  request<{ message: string }>(`/admin/blogs/${id}`, { method: "DELETE" });

/* ---------------- contact messages ---------------- */

export interface AdminContact {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status?: string;
  createdAt?: string;
  [key: string]: any;
}

export const getAdminContacts = (params: Record<string, string | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return request<{ messages?: AdminContact[]; contacts?: AdminContact[]; data?: any }>(
    `/admin/contacts${qs ? `?${qs}` : ""}`
  ).then((r) => r.messages ?? r.contacts ?? r.data?.messages ?? r.data?.contacts ?? []);
};

export const updateAdminContactStatus = (id: string, status: string) =>
  request<{ data?: AdminContact }>(`/admin/contacts/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  }).then((r) => (r.data ?? r) as any);

/* ---------------- recorded classes (admin) ---------------- */

export interface AdminRecordedClass {
  id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  thumbnail?: string;
  duration?: string;
  classDate?: string;
  instructor?: string;
  status?: string;
  order?: number;
  [key: string]: any;
}

export const getAdminRecordedClasses = () =>
  request<{ recordedClasses: AdminRecordedClass[] }>("/admin/recorded-classes").then(
    (r) => r.recordedClasses ?? []
  );

export const createAdminRecordedClass = (payload: Record<string, any>) =>
  request<{ data?: AdminRecordedClass }>("/admin/recorded-classes", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const updateAdminRecordedClass = (id: string, payload: Record<string, any>) =>
  request<{ data?: AdminRecordedClass }>(`/admin/recorded-classes/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const deleteAdminRecordedClass = (id: string) =>
  request<{ message: string }>(`/admin/recorded-classes/${id}`, { method: "DELETE" });

/* ---------------- certificates ---------------- */

export interface AdminCertificate {
  id: string;
  studentName?: string;
  studentEmail?: string;
  courseTitle?: string;
  certificateId?: string;
  issuedAt?: string;
  [key: string]: any;
}

export const getAdminCertificates = (params: Record<string, string | undefined> = {}) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return request<{ certificates: AdminCertificate[] }>(
    `/admin/certificates${qs ? `?${qs}` : ""}`
  ).then((r) => r.certificates ?? []);
};

/* ---------------- uploads ---------------- */

export const uploadAdminFile = async (
  kind: "video" | "book" | "image",
  file: File
): Promise<{ url?: string; key?: string }> => {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/admin/upload/${kind}`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new ApiError(data.message || "Upload failed", res.status, data.errors);
  }
  return data.data || data;
};

// Raw course JSON (toCourseJSON shape) for the course builder edit form
export const getAdminCourseJSON = (id: string) =>
  request<{ course: any }>(`/admin/courses/${id}`).then((r) => r.course);

export const updateAdminCourseJSON = (id: string, payload: Record<string, any>) =>
  request<{ course: any }>(`/admin/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => r.course);

export interface CourseStudent {
  studentId: string;
  name: string;
  email: string;
  avatar?: string;
  enrolledAt: string;
  status: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  assignmentsSubmitted: number;
  assignmentsPending: number;
  avgScore: number | null;
  revisionRequired: number;
  lastActivity: string;
}

export const getCourseStudents = (courseId: string) =>
  request<{ students: CourseStudent[] }>(`/admin/courses/${courseId}/students`).then(
    (r) => r.students ?? []
  );

/* ---------------- student detail ---------------- */

export interface StudentDetailEnrollment {
  id: string;
  courseId: string;
  courseName: string;
  courseSlug?: string;
  courseThumbnail?: string;
  enrolledOn: string;
  purchaseDate?: string;
  amountPaid: number;
  paymentStatus?: string;
  progress: number;
  status: string;
  rawStatus?: string;
  certificateNumber?: string | null;
  certificateFileName?: string | null;
  certificateUrl?: string | null;
  certificateId?: string | null;
  completedLessons?: number;
  totalLessons?: number;
  assignmentsSubmitted?: number;
  assignmentsPending?: number;
  lessonProgress?: {
    lessonId: string;
    moduleId: string;
    lessonTitle: string;
    moduleTitle: string;
    completed: boolean;
    completionDate?: string;
  }[];
}

export interface StudentDetailSubmission {
  id: string;
  assignmentId: string;
  assignmentTitle?: string;
  courseId?: string;
  courseName?: string;
  moduleTitle?: string;
  attemptNumber?: number;
  submissionText?: string;
  submittedFileName?: string;
  fileUrl?: string;
  submittedAt?: string;
  score?: number | null;
  grade?: string;
  instructorFeedback?: string;
  revisionReason?: string;
  reviewStatus?: string;
  answers?: any[];
}

export interface StudentDetail {
  student: {
    id: string;
    name: string;
    email: string;
    mobile: string;
    avatar?: string;
    joinedOn: string;
    accountStatus?: string;
    role?: string;
  };
  enrollments: StudentDetailEnrollment[];
  payments: any[];
  submissions: StudentDetailSubmission[];
  certificates: any[];
}

export const getStudentDetail = (id: string) =>
  request<{ data: StudentDetail }>(`/admin/students/${id}`).then((r) => (r.data ?? r) as any);

export interface AdminSettings {
  schoolName: string;
  supportEmail: string;
  currency: string;
  timezone: string;
  enrollmentAlerts: boolean;
  assignmentAlerts: boolean;
  paymentProvider: string;
}

export const getAdminSettings = () =>
  request<{ data: AdminSettings }>("/admin/settings").then(
    (r) => (r.data ?? r) as AdminSettings
  );

export const updateAdminSettings = (patch: Partial<AdminSettings>) =>
  request<{ data: AdminSettings }>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify(patch),
  }).then((r) => (r.data ?? r) as AdminSettings);

/* ---------------- Payment Policies ---------------- */

export interface AdminPaymentPolicy {
  _id?: string;
  id?: string;
  name: string;
  code: string;
  description?: string;
  applicableCategories?: string[];
  allowFullPayment: boolean;
  allowAdvanceDeposit: boolean;
  depositAmountUSD: number;
  depositAmountINR: number;
  paypalFeeUSD: number;
  balanceDuePolicy: string;
  gstPercent: number;
  applyGstAutomatically: boolean;
  cardFeePercent: number;
  applyCardFeeAutomatically: boolean;
  additionalStayPerDayUSD: number;
  ayurvedaStayPerWeekUSD: number;
  refundPolicy: string;
  cancellationPolicy: string;
  verificationStatus: "verified" | "needs-confirmation";
  isActive: boolean;
}

export const getAdminPaymentPolicies = () =>
  request<{ data: { policies: AdminPaymentPolicy[] } }>("/admin/payment-policies").then(
    (r) => (r.data?.policies ?? []) as AdminPaymentPolicy[]
  );

export const createAdminPaymentPolicy = (payload: Partial<AdminPaymentPolicy>) =>
  request<{ data: { policy: AdminPaymentPolicy } }>("/admin/payment-policies", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.data.policy);

export const updateAdminPaymentPolicy = (id: string, payload: Partial<AdminPaymentPolicy>) =>
  request<{ data: { policy: AdminPaymentPolicy } }>(`/admin/payment-policies/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => r.data.policy);

export const deleteAdminPaymentPolicy = (id: string) =>
  request<{ message: string }>(`/admin/payment-policies/${id}`, { method: "DELETE" });

/* ---------------- Course Categories ---------------- */

export interface AdminCourseCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order?: number;
  visible?: boolean;
}

export const getAdminCourseCategories = () =>
  request<{ data: { categories: AdminCourseCategory[] } }>("/admin/course-categories").then(
    (r) => r.data?.categories ?? []
  );

export const createAdminCourseCategory = (payload: Partial<AdminCourseCategory>) =>
  request<{ data: { category: AdminCourseCategory } }>("/admin/course-categories", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.data.category);

export const deleteAdminCourseCategory = (id: string) =>
  request<{ message: string }>(`/admin/course-categories/${id}`, { method: "DELETE" });

/* ---------------- Activity Logs ---------------- */

export interface ActivityLogEntry {
  id: string;
  userEmail: string;
  userRole: string;
  method: string;
  path: string;
  statusCode: number;
  ip: string;
  createdAt: string;
}

export interface ActivityLogsResponse {
  logs: ActivityLogEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const getAdminLogs = (params: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  method?: string;
  status?: string;
} = {}) => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) qs.set(k, String(v));
  });
  const query = qs.toString();
  return request<ActivityLogsResponse & { success?: boolean; message?: string }>(
    `/admin/logs${query ? `?${query}` : ""}`
  );
};
