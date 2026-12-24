import type {
  SubscriptionPlan,
  SubscriptionStatus,
  UserRole,
} from "./common.types";

export interface EducationHistoryItem {
  level: "SSC" | "HSC" | "Graduation" | "Post-Graduation";
  institution?: string;
  groupOrSubject?: string;
  passingYear?: string;
}

export interface AcademicProfile {
  institutionName?: string;
  educationLevel?:
    | ""
    | "school"
    | "ssc"
    | "hsc"
    | "undergraduate"
    | "postgraduate"
    | "professional";
  guardianPhone?: string;
  educationHistory?: EducationHistoryItem[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  isPhoneVerified: boolean;
  role: UserRole;
  isBlocked: boolean;
  avatar?: string;
  academicProfile?: AcademicProfile;
  academyName?: string;
  academySlug?: string;
  customDomain?: string;
  isCustomDomainVerified: boolean;
  subscriptionPlan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  tenantInstructorId?: string;
  createdAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  tenantSlug?: string;
  tenantHost?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: "student" | "instructor";
  academyName?: string;
  academySlug?: string;
  tenantSlug?: string;
  tenantHost?: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}
