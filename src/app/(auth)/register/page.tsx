import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, roleDashboardPath } from "@/lib/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Intern Registration",
};

export default async function RegisterPage() {
  const session = await getSession();
  if (session) {
    redirect(roleDashboardPath(session.role));
  }

  return (
    <AuthShell
      title="Apply as an intern"
      subtitle="Create your account and submit your domain application."
    >
      <RegisterForm />
    </AuthShell>
  );
}
