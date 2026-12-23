import { redirect } from "next/navigation";
import { getSession, roleDashboardPath } from "@/lib/auth";

export default async function DashboardRedirectPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  redirect(roleDashboardPath(session.role));
}
