import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, roleDashboardPath } from "@/lib/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(roleDashboardPath(session.role));
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your Intern, Mentor, or Admin workspace."
    >
      <LoginForm />
    </AuthShell>
  );
}
