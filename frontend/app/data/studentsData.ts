import type { StudentAccountStatus, StudentLessonProgress } from "@/app/types/Student";

export type EnrollmentStatus = "in-progress" | "completed";

export interface CourseEnrollment {
  id: string;
  courseId: string;
  courseName: string;
  courseThumbnail?: string;
  batch?: string;
  enrolledOn: string;
  purchaseDate?: string;
  amountPaid: number;
  progress: number;
  status: EnrollmentStatus;
  certificateFileName?: string | null;
  certificateUrl?: string | null;
  completedLessons?: number;
  totalLessons?: number;
  assignmentsSubmitted?: number;
  assignmentsPending?: number;
  lessonProgress?: StudentLessonProgress[];
}

export interface Student {
  id: string;
  name: string;
  email: string;
  mobile: string;
  joinedOn: string;
  accountStatus?: StudentAccountStatus;
  enrollments: CourseEnrollment[];
}

export const INITIAL_STUDENTS: Student[] = [
  {
    id: "s1",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    mobile: "+91 98765 43210",
    joinedOn: "12 Aug 2026",
    accountStatus: "active",
    enrollments: [
      {
        id: "e1",
        courseId: "c1",
        courseName: "200 Hour Yoga Teacher Training",
        batch: "Batch A - Aug 2026",
        enrolledOn: "12 Aug 2026",
        purchaseDate: "12 Aug 2026",
        amountPaid: 25000,
        progress: 100,
        status: "completed",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 10,
        totalLessons: 10,
        assignmentsSubmitted: 3,
        assignmentsPending: 0,
      },
      {
        id: "e2",
        courseId: "c3",
        courseName: "Prenatal Yoga Teacher Training",
        batch: "Batch C - Sep 2026",
        enrolledOn: "02 Sep 2026",
        purchaseDate: "02 Sep 2026",
        amountPaid: 12000,
        progress: 45,
        status: "in-progress",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 2,
        totalLessons: 4,
        assignmentsSubmitted: 0,
        assignmentsPending: 2,
      },
    ],
  },
  {
    id: "s2",
    name: "Arjun Mehta",
    email: "arjun.mehta@example.com",
    mobile: "+91 91234 56780",
    joinedOn: "20 Aug 2026",
    accountStatus: "active",
    enrollments: [
      {
        id: "e3",
        courseId: "c3",
        courseName: "Prenatal Yoga Teacher Training",
        batch: "Batch B - Aug 2026",
        enrolledOn: "20 Aug 2026",
        purchaseDate: "20 Aug 2026",
        amountPaid: 12000,
        progress: 30,
        status: "in-progress",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 1,
        totalLessons: 4,
        assignmentsSubmitted: 1,
        assignmentsPending: 1,
      },
      {
        id: "e7",
        courseId: "c1",
        courseName: "200 Hour Yoga Teacher Training",
        batch: "Batch B - May 2026",
        enrolledOn: "20 May 2026",
        purchaseDate: "20 May 2026",
        amountPaid: 25000,
        progress: 10,
        status: "in-progress",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 1,
        totalLessons: 10,
        assignmentsSubmitted: 0,
        assignmentsPending: 1,
      },
    ],
  },
  {
    id: "s3",
    name: "Sara Khan",
    email: "sara.khan@example.com",
    mobile: "+91 99887 66554",
    joinedOn: "01 Jul 2026",
    accountStatus: "active",
    enrollments: [
      {
        id: "e4",
        courseId: "c2",
        courseName: "300 Hour Advanced Yoga Training",
        batch: "Batch A - Jul 2026",
        enrolledOn: "01 Jul 2026",
        purchaseDate: "01 Jul 2026",
        amountPaid: 38000,
        progress: 100,
        status: "completed",
        certificateFileName: "sara-300hr-certificate.pdf",
        certificateUrl: "#",
        completedLessons: 4,
        totalLessons: 4,
        assignmentsSubmitted: 2,
        assignmentsPending: 0,
      },
      {
        id: "e5",
        courseId: "c1",
        courseName: "200 Hour Yoga Teacher Training",
        batch: "Batch D - Jan 2026",
        enrolledOn: "05 Jan 2026",
        purchaseDate: "05 Jan 2026",
        amountPaid: 25000,
        progress: 100,
        status: "completed",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 10,
        totalLessons: 10,
        assignmentsSubmitted: 3,
        assignmentsPending: 0,
      },
      {
        id: "e8",
        courseId: "c3",
        courseName: "Prenatal Yoga Teacher Training",
        batch: "Batch A - Apr 2026",
        enrolledOn: "10 Apr 2026",
        purchaseDate: "10 Apr 2026",
        amountPaid: 12000,
        progress: 20,
        status: "in-progress",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 1,
        totalLessons: 4,
        assignmentsSubmitted: 0,
        assignmentsPending: 1,
      },
    ],
  },
  {
    id: "s4",
    name: "Rohit Verma",
    email: "rohit.verma@example.com",
    mobile: "+91 90000 11223",
    joinedOn: "15 Jun 2026",
    accountStatus: "active",
    enrollments: [
      {
        id: "e6",
        courseId: "c1",
        courseName: "200 Hour Yoga Teacher Training",
        batch: "Batch C - Jun 2026",
        enrolledOn: "15 Jun 2026",
        purchaseDate: "15 Jun 2026",
        amountPaid: 25000,
        progress: 100,
        status: "completed",
        certificateFileName: "rohit-200hr-certificate.pdf",
        certificateUrl: "#",
        completedLessons: 10,
        totalLessons: 10,
        assignmentsSubmitted: 3,
        assignmentsPending: 0,
      },
      {
        id: "e10",
        courseId: "c2",
        courseName: "300 Hour Advanced Yoga Training",
        batch: "Batch B - Mar 2026",
        enrolledOn: "11 Mar 2026",
        purchaseDate: "11 Mar 2026",
        amountPaid: 38000,
        progress: 65,
        status: "in-progress",
        certificateFileName: null,
        certificateUrl: null,
        completedLessons: 3,
        totalLessons: 4,
        assignmentsSubmitted: 1,
        assignmentsPending: 1,
      },
    ],
  },
];

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}