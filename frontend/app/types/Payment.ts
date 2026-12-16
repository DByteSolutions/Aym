export type PaymentStatus = "paid" | "pending" | "refunded" | "failed";

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  enrollmentId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: string;
  transactionRef: string;
  paidOn: string;
  invoiceUrl?: string;
}
