import type { Metadata } from "next";
import { CalendarCheck, ClipboardCheck, UserCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { InternTasksPanel } from "@/components/dashboard/intern-tasks-panel";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Intern Workspace",
};

export const dynamic = "force-dynamic";

const statusVariant: Record<string, BadgeVariant> = {
  PENDING: "warning",
  UNDER_REVIEW: "primary",
  APPROVED: "success",
  REJECTED: "danger",
  PRESENT: "success",
  LATE: "warning",
  ABSENT: "danger",
  EXCUSED: "neutral",
};

export default async function InternDashboardPage() {
  const session = await requireSession(["INTERN"]);

  const intern = await prisma.intern.findUnique({
    where: { userId: session.userId },
    include: {
      mentor: { include: { user: { select: { name: true, email: true } } } },
      applications: { orderBy: { submittedAt: "desc" } },
      submissions: { include: { task: true }, orderBy: { submittedAt: "desc" } },
      attendance: { orderBy: { date: "desc" }, take: 10 },
    },
  });

  const tasks = intern?.domain
    ? await prisma.task.findMany({
        where: { domain: intern.domain, status: "PUBLISHED" },
        orderBy: { weekNumber: "asc" },
      })
    : [];

  const submissionByTask = new Map(
    (intern?.submissions ?? []).map((sub) => [sub.taskId, sub]),
  );

  const latestApp = intern?.applications[0];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        userName={session.name}
        userEmail={session.email}
        role={session.role}
        workspaceTitle="Intern Workspace"
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Welcome, {session.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track your application, mentor assignment, submit weekly tasks, and view attendance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Application Status</span>
                <ClipboardCheck className="h-4 w-4 text-brand" />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant={statusVariant[latestApp?.status ?? "PENDING"] ?? "neutral"}>
                  {latestApp?.status ?? "PENDING"}
                </Badge>
                <span className="text-sm font-medium text-foreground">
                  {intern?.domain ?? "No domain"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Assigned Mentor</span>
                <UserCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {intern?.mentor?.user.name ?? "Pending admin assignment"}
              </p>
              {intern?.mentor && (
                <p className="text-xs text-muted-foreground">{intern.mentor.user.email}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Attendance Entries</span>
                <CalendarCheck className="h-4 w-4 text-brand" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-foreground">
                {intern?.attendance.length ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Tasks & Submissions</CardTitle>
              <CardDescription>
                Published tasks for {intern?.domain ?? "your selected domain"}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InternTasksPanel
                tasks={tasks.map((task) => {
                  const sub = submissionByTask.get(task.id);
                  return {
                    id: task.id,
                    title: task.title,
                    description: task.description,
                    weekNumber: task.weekNumber,
                    dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : null,
                    maxScore: task.maxScore,
                    submission: sub
                      ? {
                          githubUrl: sub.githubUrl,
                          liveUrl: sub.liveUrl,
                          notes: sub.notes,
                          status: sub.status,
                          score: sub.score,
                          feedback: sub.feedback,
                        }
                      : null,
                  };
                })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Attendance</CardTitle>
              <CardDescription>Daily check-in history.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {intern?.attendance.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {att.date.toISOString().slice(0, 10)}
                    </p>
                    {att.notes && <p className="text-xs text-muted">{att.notes}</p>}
                  </div>
                  <Badge variant={statusVariant[att.status] ?? "neutral"}>{att.status}</Badge>
                </div>
              ))}
              {(!intern || intern.attendance.length === 0) && (
                <p className="py-6 text-center text-sm text-muted">
                  No attendance entries recorded yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
