export type PaymentProvider = "sslcommerz" | "eps";
export type PaymentType = "course_enrollment" | "saas_subscription";
export type PaymentStatus = "pending" | "completed" | "failed" | "cancelled";

export interface InitPaymentResponse {
  freeEnrollment: boolean;
  transactionId: string | null;
  gatewayPageUrl: string | null;
  amount?: number;
  currency?: "BDT";
  provider?: PaymentProvider;
}

export interface PaymentReceiptCourse {
  _id: string;
  title: string;
  slug: string;
  thumbnail?: string;
  price?: number;
}

export interface PaymentReceipt {
  _id: string;
  userId: string;
  paymentType: PaymentType;
  subscriptionPlan?: string;
  provider: PaymentProvider;
  transactionId: string;
  amount: number;
  currency: "BDT";
  status: PaymentStatus;
  verified: boolean;
  paidAt?: string;
  createdAt: string;
  courseId?: PaymentReceiptCourse | string;
}
