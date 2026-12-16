import {
  getAdminAssignments,
  getAdminAssignment,
  createAdminAssignment,
  updateAdminAssignment,
  deleteAdminAssignmentApi,
  getAdminCourse,
} from "@/app/lib/adminApi";
import {
  getInstructorAssignments,
  getInstructorAssignment,
  createInstructorAssignment,
  updateInstructorAssignment,
  deleteInstructorAssignment,
  getInstructorCourses,
  getCurrentRole,
} from "@/app/lib/instructorApi";
import type { Assignment, AssignmentCourse, AssignmentQuestion } from "@/app/types/Assignment";

/* Shared data layer for the assignment builder pages.
   The same pages are used under /admin and /instructor — this picks the
   right API based on the logged-in role. */

const toDateInput = (d?: string | null) => (d ? String(d).slice(0, 10) : "");

const formatDue = (d?: string | null) => {
  if (!d) return "";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return String(d);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const toQuestion = (q: any): AssignmentQuestion => ({
  id: q.id || `q${Math.random().toString(36).slice(2, 9)}`,
  type: q.type === "mcq" ? "mcq" : "text",
  question: q.question || "",
  points: q.points ?? 0,
  options: q.options,
  correctAnswer: q.correctAnswer,
  explanation: q.explanation || "",
});

const toAssignment = (a: any): Assignment => ({
  id: a.id,
  title: a.title,
  description: a.description || "",
  dueDate: toDateInput(a.dueDate),
  status: "pending",
  questions: (a.questions || []).map(toQuestion),
  // extra fields used by the list page
  ...({ dueDateLabel: formatDue(a.dueDate) } as any),
});

const toPayload = (body: {
  title: string;
  description?: string;
  dueDate?: string;
  questions: AssignmentQuestion[];
}) => ({
  title: body.title,
  description: body.description || "",
  dueDate: body.dueDate || null,
  questions: (body.questions || []).map((q) => ({
    id: q.id,
    type: q.type,
    question: q.question,
    points: q.points ?? 0,
    options: q.type === "mcq" ? q.options : undefined,
    correctAnswer: q.type === "mcq" ? q.correctAnswer : undefined,
    explanation: q.explanation || "",
  })),
  status: "published",
  maxScore: (body.questions || []).reduce((s, q) => s + (q.points || 0), 0) || 100,
});

async function isInstructor() {
  return (await getCurrentRole()) === "instructor";
}

export async function getAssignmentCourse(classId: string): Promise<AssignmentCourse | null> {
  if (await isInstructor()) {
    const courses = await getInstructorCourses();
    const c: any = (courses || []).find((x: any) => (x.id || x._id) === classId);
    if (!c) return null;
    return {
      id: c.id || c._id,
      title: c.title || c.courseName || "",
      subtitle: c.category || "",
      thumbnail: c.thumbnail || "",
      assignments: [],
    };
  }
  const course = await getAdminCourse(classId).catch(() => null);
  if (!course) return null;
  return {
    id: course._id,
    title: course.title,
    subtitle: course.category || "",
    thumbnail: course.thumbnail || "",
    assignments: [],
  };
}

export async function getCourseAssignments(classId: string): Promise<Assignment[]> {
  if (await isInstructor()) {
    const list = await getInstructorAssignments({ courseId: classId });
    return (list || []).map(toAssignment);
  }
  const list = await getAdminAssignments({ courseId: classId });
  return (list || []).map(toAssignment);
}

export async function getCourseAssignment(
  classId: string,
  assignmentId: string
): Promise<Assignment | null> {
  try {
    if (await isInstructor()) {
      const a = await getInstructorAssignment(assignmentId);
      return a ? toAssignment(a) : null;
    }
    const a = await getAdminAssignment(assignmentId);
    return a ? toAssignment(a) : null;
  } catch {
    return null;
  }
}

export async function createCourseAssignment(
  classId: string,
  body: Parameters<typeof toPayload>[0]
) {
  const payload = toPayload(body);
  if (await isInstructor()) {
    return createInstructorAssignment(classId, payload);
  }
  return createAdminAssignment({ ...payload, courseId: classId });
}

export async function updateCourseAssignment(
  classId: string,
  assignmentId: string,
  body: Parameters<typeof toPayload>[0]
) {
  const payload = toPayload(body);
  if (await isInstructor()) {
    return updateInstructorAssignment(assignmentId, payload);
  }
  return updateAdminAssignment(assignmentId, { ...payload, courseId: classId });
}

export async function deleteCourseAssignment(classId: string, assignmentId: string) {
  if (await isInstructor()) {
    return deleteInstructorAssignment(assignmentId);
  }
  return deleteAdminAssignmentApi(assignmentId);
}

// Base path for client-side navigation (/admin vs /instructor)
export async function assignmentsBasePath(): Promise<string> {
  return (await isInstructor()) ? "/instructor" : "/admin";
}
