import { refreshSession } from "./roleAuth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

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
  const doFetch = () =>
    fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(init.headers || {}) },
    });
  let res = await doFetch();
  if (res.status === 401 && (await refreshSession())) {
    res = await doFetch();
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.success === false) {
    throw new ApiError(data.message || "Something went wrong", res.status, data.errors);
  }
  return data as T;
}

const qs = (params: Record<string, string | number | undefined | null>) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
};

/* ---------------- Public courses ---------------- */

export const getPublicCourses = (params: Record<string, string | number | undefined> = {}) =>
  request<{ courses?: any[]; total?: number; page?: number; limit?: number }>(
    `/courses${qs(params)}`
  );

export const getPublicCourse = (idOrSlug: string) =>
  request<{ data?: { course?: any }; course?: any }>(`/courses/${idOrSlug}`).then(
    (r) => r.data?.course ?? r.course ?? r.data
  );

/* ---------------- Enrollments / progress ---------------- */

export interface Enrollment {
  id: string;
  courseId: string;
  course: any;
  status: string;
  enrolledAt: string;
  completedAt: string | null;
  progressPercent: number;
  progress: { lessonId: string; completed: boolean; completedAt?: string }[];
}

export const getEnrollments = () =>
  request<{ data?: { enrollments?: Enrollment[] }; enrollments?: Enrollment[] }>("/user/enrollments")
    .then((r) => r.data?.enrollments ?? r.enrollments ?? []);

export const enrollInCourse = (courseId: string) =>
  request<{ data?: any; enrollment?: any }>("/user/enrollments", {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });

export const getCourseProgress = (courseId: string) =>
  request<any>(`/user/courses/${courseId}/progress`);

export const markLessonProgress = (courseId: string, lessonId: string, completed: boolean) =>
  request<any>("/user/progress", {
    method: "POST",
    body: JSON.stringify({ courseId, lessonId, completed }),
  });

export const lessonStreamUrl = (courseId: string, lessonId: string) =>
  `${API_BASE}/user/courses/${courseId}/lessons/${lessonId}/stream`;

/* ---------------- Notes ---------------- */

export interface Note {
  id: string;
  courseId: string;
  lessonId: string;
  title: string;
  content: string;
  fileName: string;
  fileUrl: string;
  sizeMb: number;
  createdAt: string;
  updatedAt: string;
}

export const getNotes = (courseId?: string, lessonId?: string) =>
  request<{ data?: { notes?: Note[] }; notes?: Note[] }>(
    `/user/notes${qs({ courseId, lessonId })}`
  ).then((r) => r.data?.notes ?? r.notes ?? []);

export const createNote = (payload: Partial<Note> & { courseId: string; title: string }) =>
  request<Note>("/user/notes", { method: "POST", body: JSON.stringify(payload) });

export const updateNote = (id: string, payload: Partial<Note>) =>
  request<Note>(`/user/notes/${id}`, { method: "PUT", body: JSON.stringify(payload) });

export const deleteNote = (id: string) =>
  request<any>(`/user/notes/${id}`, { method: "DELETE" });

/* ---------------- Certificates ---------------- */

export interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  certificateNumber: string;
  issuedOn: string;
  fileName: string;
  fileUrl: string;
}

export const getCertificates = () =>
  request<{ data?: { certificates?: Certificate[] }; certificates?: Certificate[] }>(
    "/user/certificates"
  ).then((r) => r.data?.certificates ?? r.certificates ?? []);

/* ---------------- Meetings ---------------- */

export interface Meeting {
  id: string;
  title: string;
  description: string;
  courseId: string;
  courseTitle: string;
  platform: string;
  joinUrl: string;
  meetingId: string;
  passcode: string;
  scheduledAt: string;
  scheduledDate: string;
  scheduledTime: string;
  startDateTime: string;
  durationMinutes: number;
  instructorName: string;
  status: string;
}

export const getMyMeetings = (scope?: string) =>
  request<{ data?: { meetings?: Meeting[] }; meetings?: Meeting[] }>(
    `/meetings${qs({ scope })}`
  ).then((r) => r.data?.meetings ?? r.meetings ?? []);

export const getCourseMeetings = (courseId: string) =>
  request<{ data?: { meetings?: Meeting[] }; meetings?: Meeting[] }>(
    `/meetings/course/${courseId}`
  ).then((r) => r.data?.meetings ?? r.meetings ?? []);

/* ---------------- Assignments ---------------- */

export interface MyAssignment {
  id: string;
  title: string;
  description: string;
  instructions: string;
  courseId: string;
  courseTitle: string;
  dueDate: string | null;
  maxScore: number;
  submissionType: string;
  attachmentName: string;
  attachmentUrl: string;
  allowResubmission: boolean;
  maxAttempts: number;
  status: string;
  mySubmission: {
    id: string;
    attemptNumber: number;
    submittedAt: string;
    score: number | null;
    mcqScore?: number | null;
    answers?: { questionId: string; mcqAnswer?: number; textAnswer?: string }[];
    reviewStatus: string;
    instructorFeedback: string;
    revisionReason: string;
  } | null;
}

export const getMyAssignments = (courseId?: string) =>
  request<{ data?: { assignments?: MyAssignment[] }; assignments?: MyAssignment[] }>(
    courseId ? `/assignments/course/${courseId}` : "/assignments"
  ).then((r) => r.data?.assignments ?? r.assignments ?? []);

export interface AssignmentQuestion {
  id: string;
  type: "mcq" | "text";
  question: string;
  points: number;
  options?: string[];
  correctAnswer?: number;
  explanation?: string;
}

export interface AssignmentDetail extends MyAssignment {
  questions: AssignmentQuestion[];
}

export const getMyAssignment = (id: string) =>
  request<{ data?: AssignmentDetail }>(`/assignments/${id}`).then((r) => (r.data ?? r) as any);

export const submitAssignment = (
  id: string,
  payload: {
    submissionText?: string;
    fileName?: string;
    fileUrl?: string;
    answers?: { questionId: string; mcqAnswer?: number; textAnswer?: string }[];
  }
) =>
  request<any>(`/assignments/${id}/submit`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

/* ---------------- Payments ---------------- */

export interface PaymentRecord {
  id: string;
  courseId: string;
  courseTitle: string;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  orderId?: string;
  paymentId?: string;
  paidAt: string | null;
  createdAt: string;
}

export const getPaymentHistory = () =>
  request<{ data?: { payments?: PaymentRecord[] }; payments?: PaymentRecord[] }>(
    "/payment/history"
  ).then((r) => r.data?.payments ?? r.payments ?? []);

/* ---------------- Recorded classes ---------------- */

export interface RecordedClass {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  thumbnail: string;
  totalHours: string;
  description: string;
  modules: {
    id: string;
    title: string;
    description: string;
    videoUrl: string;
    thumbnail: string;
    duration: string;
    classDate: string;
    uploadedAt: string;
    instructor: string;
    order: number;
  }[];
}

export const getRecordedClasses = (params: { search?: string; page?: number; limit?: number } = {}) =>
  request<{ data?: any; recordedClasses?: RecordedClass[]; total?: number }>(
    `/recorded-classes${qs(params as any)}`
  );

export const getRecordedClass = (idOrSlug: string) =>
  request<{ data?: RecordedClass }>(`/recorded-classes/${idOrSlug}`).then((r) => (r.data ?? r) as any);

/* ---------------- Blog ---------------- */

export interface ApiBlog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  category: string;
  authorName: string;
  authorBio: string;
  authorImage: string;
  tags: string[];
  publishedAt: string | null;
  createdAt: string;
}

export const getBlogs = (params: { search?: string; category?: string; page?: number; limit?: number } = {}) =>
  request<{ data?: { blogs?: ApiBlog[]; total?: number } }>(`/blogs${qs(params as any)}`).then(
    (r) => r.data ?? { blogs: [], total: 0 }
  );

export const getBlogBySlug = (slug: string) =>
  request<{ data?: ApiBlog }>(`/blogs/${slug}`).then((r) => (r.data ?? r) as any);

/* ---------------- Contact ---------------- */

export const submitContact = (payload: { name: string; email: string; subject?: string; message: string }) =>
  request<{ message?: string }>("/contact", { method: "POST", body: JSON.stringify(payload) });

/* ---------------- Newsletter ---------------- */

export const subscribeNewsletter = (email: string, source: "footer" | "blog" = "footer") =>
  request<{ message?: string }>("/newsletter", {
    method: "POST",
    body: JSON.stringify({ email, source }),
  });

/* ---------------- Payments / checkout ---------------- */

export interface RazorpayOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface PaymentOrderPayload {
  courseId: string;
  paymentMode?: "full" | "deposit";
  accommodationType?: "dormitory" | "shared" | "private" | "luxury" | "course-only";
  batchId?: string;
}

export const createRazorpayOrder = (input: string | PaymentOrderPayload) => {
  const payload = typeof input === "string" ? { courseId: input } : input;
  return request<{ data?: RazorpayOrder }>("/payment/razorpay/order", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);
};

export const verifyRazorpayPayment = (payload: {
  courseId?: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) =>
  request<{ data?: any }>("/payment/razorpay/verify", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => (r.data ?? r) as any);

export const createStripeIntent = (input: string | PaymentOrderPayload) => {
  const payload = typeof input === "string" ? { courseId: input } : input;
  return request<{ data?: { clientSecret?: string; paymentIntentId?: string; publishableKey?: string | null; amount?: number; currency?: string; pricingSnapshot?: any } }>(
    "/payment/stripe/intent",
    { method: "POST", body: JSON.stringify(payload) }
  ).then((r) => (r.data ?? r) as any);
};

export const confirmStripePayment = (paymentIntentId: string) =>
  request<{ data?: { alreadyProcessed?: boolean; courseId?: string } }>(
    "/payment/stripe/confirm",
    { method: "POST", body: JSON.stringify({ paymentIntentId }) }
  ).then((r) => r.data ?? r);
