import { redirect } from "next/navigation";

/**
 * app.shikhaibd.com is strictly the SaaS application portal (not a marketing landing page).
 * Visitors hitting the root URL are redirected directly to /login.
 * (Public marketing website lives at https://shikhaibd.com.)
 */
export default function AppRootRedirectPage() {
  redirect("/login");
}
