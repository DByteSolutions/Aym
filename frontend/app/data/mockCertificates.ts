import type { Certificate } from "@/app/types/Certificate";

export const certificates: Certificate[] = [
  {
    id: "cert1",
    studentId: "s1",
    courseId: "c1",
    enrollmentId: "e1",
    issuedOn: "2026-09-10",
    fileName: "priya-200hr-certificate.pdf",
    fileUrl: "#",
    certificateNumber: "AYM-200-2026-0114",
  },
  {
    id: "cert2",
    studentId: "s3",
    courseId: "c2",
    enrollmentId: "e4",
    issuedOn: "2026-08-05",
    fileName: "sara-300hr-certificate.pdf",
    fileUrl: "#",
    certificateNumber: "AYM-300-2026-0042",
  },
  {
    id: "cert3",
    studentId: "s3",
    courseId: "c1",
    enrollmentId: "e5",
    issuedOn: "2026-02-01",
    fileName: "sara-200hr-certificate.pdf",
    fileUrl: "#",
    certificateNumber: "AYM-200-2026-0009",
  },
  {
    id: "cert4",
    studentId: "s4",
    courseId: "c1",
    enrollmentId: "e6",
    issuedOn: "2026-07-20",
    fileName: "rohit-200hr-certificate.pdf",
    fileUrl: "#",
    certificateNumber: "AYM-200-2026-0098",
  },
];

export function getCertificatesByStudent(studentId: string): Certificate[] {
  return certificates.filter((c) => c.studentId === studentId);
}

export function getCertificateByEnrollment(
  enrollmentId: string,
): Certificate | undefined {
  return certificates.find((c) => c.enrollmentId === enrollmentId);
}
