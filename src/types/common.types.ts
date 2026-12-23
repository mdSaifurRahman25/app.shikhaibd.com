export type UserRole =
  | "student"
  | "instructor"
  | "moderator"
  | "support"
  | "admin";

export type SubscriptionPlan =
  | "free"
  | "essential"
  | "complete"
  | "growth"
  | "scale";

export type SubscriptionStatus = "active" | "trial" | "expired";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  details?: unknown;
}
