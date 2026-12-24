import { redirect } from "next/navigation";

export default function LegacyInstructorDashboardRedirect() {
  redirect("/dashboard");
}
