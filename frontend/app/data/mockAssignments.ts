import type { AdminAssignment } from "@/app/types/AssignmentAdmin";

export const adminAssignments: AdminAssignment[] = [
  {
    id: "aa1",
    title: "Module 1 Reflection — Foundations of Yoga",
    courseId: "c1",
    moduleId: "c1-m1",
    lessonId: "c1-m1-l3",
    description:
      "Reflect on the eight limbs of yoga and how they apply to daily life.",
    instructions:
      "Write a 400-600 word reflection covering at least 3 of the eight limbs.",
    attachmentName: "module1-reflection-brief.pdf",
    dueDate: "2026-09-20",
    maxScore: 20,
    passingScore: 12,
    submissionType: "text",
    allowResubmission: true,
    maxAttempts: 2,
    status: "published",
  },
  {
    id: "aa2",
    title: "Asana Alignment Video Submission",
    courseId: "c1",
    moduleId: "c1-m2",
    lessonId: "c1-m2-l2",
    description:
      "Record yourself demonstrating 5 standing asanas with correct alignment.",
    instructions:
      "Upload a video (max 5 min) demonstrating Tadasana, Trikonasana, Virabhadrasana I/II, and Utthita Parsvakonasana.",
    attachmentName: "asana-checklist.pdf",
    dueDate: "2026-09-25",
    maxScore: 30,
    passingScore: 18,
    submissionType: "file",
    allowResubmission: true,
    maxAttempts: 3,
    status: "published",
  },
  {
    id: "aa3",
    title: "Teaching Practicum — Class Plan",
    courseId: "c1",
    moduleId: "c1-m4",
    lessonId: "c1-m4-l1",
    description: "Design a 60-minute beginner class sequence.",
    instructions:
      "Submit a written sequence outline plus a short video of you teaching the warm-up section.",
    dueDate: "2026-10-02",
    maxScore: 25,
    passingScore: 15,
    submissionType: "file+text",
    allowResubmission: true,
    maxAttempts: 2,
    status: "published",
  },
  {
    id: "aa4",
    title: "Advanced Adjustment Case Study",
    courseId: "c2",
    moduleId: "c2-m2",
    lessonId: "c2-m2-l1",
    description: "Document a hands-on adjustment scenario and your reasoning.",
    instructions:
      "Submit a written case study (500 words) describing a student scenario and the adjustment approach used.",
    dueDate: "2026-12-15",
    maxScore: 20,
    passingScore: 12,
    submissionType: "text",
    allowResubmission: false,
    maxAttempts: 1,
    status: "published",
  },
  {
    id: "aa5",
    title: "Business of Yoga — Brand Plan",
    courseId: "c2",
    moduleId: "c2-m3",
    lessonId: "c2-m3-l1",
    description: "Draft a one-page teaching brand and marketing plan.",
    instructions:
      "Submit a one-page PDF covering your niche, target students, and 3 marketing channels.",
    dueDate: "2026-12-28",
    maxScore: 15,
    passingScore: 9,
    submissionType: "file",
    allowResubmission: true,
    maxAttempts: 2,
    status: "published",
  },
  {
    id: "aa6",
    title: "Trimester Contraindications Quiz Write-up",
    courseId: "c3",
    moduleId: "c3-m1",
    lessonId: "c3-m1-l2",
    description: "Summarize contraindicated poses for each trimester.",
    instructions:
      "Submit a written summary table of contraindicated poses per trimester with brief reasoning.",
    dueDate: "2026-09-15",
    maxScore: 20,
    passingScore: 12,
    submissionType: "text",
    allowResubmission: true,
    maxAttempts: 2,
    status: "published",
  },
  {
    id: "aa7",
    title: "Prenatal Sequencing Plan",
    courseId: "c3",
    moduleId: "c3-m2",
    lessonId: "c3-m2-l1",
    description: "Create a 30-minute first-trimester sequence.",
    instructions:
      "Submit a written sequence plan plus a short video walkthrough.",
    dueDate: "2026-09-21",
    maxScore: 25,
    passingScore: 15,
    submissionType: "file+text",
    allowResubmission: true,
    maxAttempts: 2,
    status: "published",
  },
  {
    id: "aa8",
    title: "Foundations Recap Worksheet",
    courseId: "c4",
    moduleId: "c4-m1",
    lessonId: "c4-m1-l1",
    description: "A short worksheet reviewing 200hr fundamentals.",
    instructions: "Complete the attached worksheet and upload as PDF.",
    attachmentName: "foundations-recap-worksheet.pdf",
    dueDate: "2026-11-05",
    maxScore: 10,
    passingScore: 6,
    submissionType: "file",
    allowResubmission: true,
    maxAttempts: 2,
    status: "draft",
  },
];

export function getAdminAssignmentById(
  id: string,
): AdminAssignment | undefined {
  return adminAssignments.find((a) => a.id === id);
}

export function getAdminAssignmentsByCourse(
  courseId: string,
): AdminAssignment[] {
  return adminAssignments.filter((a) => a.courseId === courseId);
}

export function addAdminAssignment(assignment: AdminAssignment): boolean {
  if (adminAssignments.some((a) => a.id === assignment.id)) return false;
  adminAssignments.push(assignment);
  return true;
}

export function updateAdminAssignment(
  id: string,
  updated: AdminAssignment,
): boolean {
  const idx = adminAssignments.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  adminAssignments[idx] = updated;
  return true;
}

export function deleteAdminAssignment(id: string): boolean {
  const idx = adminAssignments.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  adminAssignments.splice(idx, 1);
  return true;
}
