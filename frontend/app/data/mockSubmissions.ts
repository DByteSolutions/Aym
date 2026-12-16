import type {
  AssignmentSubmissionRecord,
  SubmissionReviewStatus,
} from "@/app/types/AssignmentAdmin";

export const submissions: AssignmentSubmissionRecord[] = [
  {
    id: "sub1",
    assignmentId: "aa1",
    studentId: "s1",
    courseId: "c1",
    moduleId: "c1-m1",
    attemptNumber: 1,
    submissionText:
      "The eight limbs guide how I approach both practice and daily conduct — especially Yama and Niyama...",
    submittedAt: "2026-09-18",
    assignedDate: "2026-09-05",
    dueDate: "2026-09-20",
    score: 18,
    grade: "A",
    instructorFeedback:
      "Thoughtful reflection, well connected to personal practice.",
    reviewStatus: "approved",
  },
  {
    id: "sub2",
    assignmentId: "aa2",
    studentId: "s1",
    courseId: "c1",
    moduleId: "c1-m2",
    attemptNumber: 1,
    submittedFileName: "priya-asana-alignment-v1.mp4",
    submittedAt: "2026-09-24",
    assignedDate: "2026-09-10",
    dueDate: "2026-09-25",
    reviewStatus: "under-review",
  },
  {
    id: "sub3",
    assignmentId: "aa3",
    studentId: "s1",
    courseId: "c1",
    moduleId: "c1-m4",
    attemptNumber: 1,
    submittedFileName: "priya-class-plan.pdf",
    submissionText:
      "60-minute beginner sequence: centering, sun salutations, standing poses, cool down.",
    submittedAt: "2026-09-30",
    assignedDate: "2026-09-15",
    dueDate: "2026-10-02",
    score: 14,
    grade: "C",
    instructorFeedback:
      "Good structure, but warm-up section needs more breath cues.",
    revisionReason:
      "Please add breath cueing detail to the warm-up section and resubmit.",
    reviewStatus: "revision-required",
  },
  {
    id: "sub4",
    assignmentId: "aa6",
    studentId: "s2",
    courseId: "c3",
    moduleId: "c3-m1",
    attemptNumber: 1,
    submissionText:
      "First trimester: avoid deep twists and prone poses. Second trimester: avoid...",
    submittedAt: "2026-09-12",
    assignedDate: "2026-09-01",
    dueDate: "2026-09-15",
    score: 17,
    grade: "B+",
    instructorFeedback:
      "Solid summary, minor gaps on third-trimester inversions.",
    reviewStatus: "completed",
  },
  {
    id: "sub5",
    assignmentId: "aa7",
    studentId: "s2",
    courseId: "c3",
    moduleId: "c3-m2",
    attemptNumber: 1,
    assignedDate: "2026-09-08",
    dueDate: "2026-09-21",
    reviewStatus: "not-submitted",
  },
  {
    id: "sub6",
    assignmentId: "aa4",
    studentId: "s3",
    courseId: "c2",
    moduleId: "c2-m2",
    attemptNumber: 1,
    submissionText:
      "Case study: a student with tight hips in Virabhadrasana II — approach used was...",
    submittedAt: "2026-12-14",
    assignedDate: "2026-12-01",
    dueDate: "2026-12-15",
    score: 19,
    grade: "A",
    instructorFeedback: "Excellent reasoning and safety awareness.",
    reviewStatus: "approved",
  },
  {
    id: "sub7",
    assignmentId: "aa5",
    studentId: "s3",
    courseId: "c2",
    moduleId: "c2-m3",
    attemptNumber: 1,
    submittedFileName: "sara-brand-plan.pdf",
    submittedAt: "2026-12-27",
    assignedDate: "2026-12-10",
    dueDate: "2026-12-28",
    reviewStatus: "submitted",
  },
  {
    id: "sub8",
    assignmentId: "aa1",
    studentId: "s3",
    courseId: "c1",
    moduleId: "c1-m1",
    attemptNumber: 1,
    submissionText:
      "Reflection on Yama, Niyama and Dharana in relation to my personal practice...",
    submittedAt: "2026-09-17",
    assignedDate: "2026-09-05",
    dueDate: "2026-09-20",
    score: 20,
    grade: "A+",
    instructorFeedback: "Outstanding depth and clarity.",
    reviewStatus: "completed",
  },
  {
    id: "sub9",
    assignmentId: "aa2",
    studentId: "s4",
    courseId: "c1",
    moduleId: "c1-m2",
    attemptNumber: 2,
    submittedFileName: "rohit-asana-alignment-v2.mp4",
    submittedAt: "2026-09-26",
    assignedDate: "2026-09-10",
    dueDate: "2026-09-25",
    score: 26,
    grade: "A-",
    instructorFeedback: "Much improved alignment on the resubmission.",
    reviewStatus: "completed",
  },
  {
    id: "sub10",
    assignmentId: "aa3",
    studentId: "s4",
    courseId: "c1",
    moduleId: "c1-m4",
    attemptNumber: 1,
    submittedFileName: "rohit-class-plan.pdf",
    submissionText: "60-minute intermediate sequence with peak backbend.",
    submittedAt: "2026-10-01",
    assignedDate: "2026-09-15",
    dueDate: "2026-10-02",
    score: 22,
    grade: "A-",
    instructorFeedback: "Great sequencing and pacing.",
    reviewStatus: "approved",
  },
  {
    id: "sub11",
    assignmentId: "aa1",
    studentId: "s4",
    courseId: "c1",
    moduleId: "c1-m1",
    attemptNumber: 1,
    assignedDate: "2026-09-05",
    dueDate: "2026-09-20",
    reviewStatus: "not-submitted",
  },
  {
    id: "sub12",
    assignmentId: "aa2",
    studentId: "s3",
    courseId: "c1",
    moduleId: "c1-m2",
    attemptNumber: 1,
    submittedFileName: "sara-asana-alignment-v1.mp4",
    submittedAt: "2026-09-24",
    assignedDate: "2026-09-10",
    dueDate: "2026-09-25",
    reviewStatus: "resubmitted",
    revisionReason:
      "Camera angle didn't show full-body alignment — please resubmit with a wider shot.",
  },
];

export function getSubmissionById(
  id: string,
): AssignmentSubmissionRecord | undefined {
  return submissions.find((s) => s.id === id);
}

export function getSubmissionsByStudent(
  studentId: string,
): AssignmentSubmissionRecord[] {
  return submissions.filter((s) => s.studentId === studentId);
}

export function getSubmissionsByAssignment(
  assignmentId: string,
): AssignmentSubmissionRecord[] {
  return submissions.filter((s) => s.assignmentId === assignmentId);
}

function setStatus(
  id: string,
  patch: Partial<AssignmentSubmissionRecord>,
): boolean {
  const idx = submissions.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  submissions[idx] = { ...submissions[idx], ...patch };
  return true;
}

// TODO: replace with PATCH /api/submissions/:id/approve once backend is ready.
export function approveSubmission(
  id: string,
  score: number,
  grade: string,
  feedback: string,
): boolean {
  return setStatus(id, {
    reviewStatus: "approved" as SubmissionReviewStatus,
    score,
    grade,
    instructorFeedback: feedback,
  });
}

export function requestResubmission(
  id: string,
  feedback: string,
  reason: string,
): boolean {
  return setStatus(id, {
    reviewStatus: "revision-required" as SubmissionReviewStatus,
    instructorFeedback: feedback,
    revisionReason: reason,
  });
}

export function markCompleted(id: string): boolean {
  return setStatus(id, { reviewStatus: "completed" as SubmissionReviewStatus });
}
