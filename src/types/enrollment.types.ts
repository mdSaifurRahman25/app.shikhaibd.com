export type EnrollmentStatus =
  | "Pending"
  | "Paid"
  | "Approved"
  | "Completed"
  | "Cancelled";

export interface EnrollmentItem {
  _id: string;
  studentId:
    | string
    | {
        _id: string;
        name: string;
        email: string;
        phone?: string;
        avatar?: string;
      };
  courseId:
    | string
    | {
        _id: string;
        title: string;
        slug: string;
        thumbnail?: string;
        category?: string;
        level?: string;
        price: number;
        seatLimit?: number;
        enrolledCount?: number;
      };
  instructorId:
    | string
    | {
        _id: string;
        name: string;
        academyName?: string;
        academySlug?: string;
      };
  amount: number;
  currency: "BDT";
  status: EnrollmentStatus;
  paymentTransactionId?: string;
  approvedAt?: string;
  completedAt?: string;
  createdAt: string;
}
