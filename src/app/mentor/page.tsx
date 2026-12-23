import type { Metadata } from "next";
import { CalendarCheck, ClipboardList, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MentorWorkbench } from "@/components/dashboard/mentor-workbench";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Mentor Workspace",
};

export const dynamic = "force-dynamic";

export default async function MentorDashboardPage() {
  const session = await requireSession(["MENTOR"]);

  const mentor = await prisma.mentor.findUnique({
    where: { userId: session.userId },
    include: {
      assignedInterns: {
        include: {
          user: { select: { name: true, email: true } },
          attendance: { orderBy: { date: "desc" }, take: 5 },
        },
      },
      assignedTasks: {
        orderBy: { weekNumber: "asc" },
      },
    },
  });

  const internIds = mentor?.assignedInterns.map((i) => i.id) ?? [];

  const submissions =
    internIds.length > 0
      ? await prisma.submission.findMany({
          where: { internId: { in: internIds } },
          include: {
            task: { select: { title: true, weekNumber: true, maxScore: true } },
            intern: { include: { user: { select: { name: true, email: true } } } },
          },
          orderBy: { submittedAt: "desc" },
        })
      : [];

  const pendingReviewCount = submissions.filter(
    (s) => s.status === "SUBMITTED" || s.status === "UNDER_REVIEW",
  ).length;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        userName={session.name}
        userEmail={session.email}
        role={session.role}
        workspaceTitle="Mentor Workspace"
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Welcome, {session.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {mentor?.title ?? "Cohort Mentor"} — score submissions and record daily attendance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Assigned Interns</span>
                <Users className="h-4 w-4 text-brand" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-foreground">
                {mentor?.assignedInterns.length ?? 0}
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  / {mentor?.maxInterns ?? 0}
                </span>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Pending Reviews</span>
                <ClipboardList className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-foreground">
                {pendingReviewCount}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Assigned Tasks</span>
                <CalendarCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-foreground">
                {mentor?.assignedTasks.length ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>

        <MentorWorkbench
          submissions={submissions.map((s) => ({
            id: s.id,
            taskTitle: s.task.title,
            maxScore: s.task.maxScore,
            internName: s.intern.user.name,
            internEmail: s.intern.user.email,
            githubUrl: s.githubUrl,
            liveUrl: s.liveUrl,
            notes: s.notes,
            status: s.status,
            score: s.score,
            feedback: s.feedback,
          }))}
          interns={(mentor?.assignedInterns ?? []).map((i) => ({
            id: i.id,
            name: i.user.name,
            domain: i.domain,
            attendance: i.attendance.map((a) => ({
              id: a.id,
              date: a.date.toISOString().slice(0, 10),
              status: a.status,
            })),
          }))}
        />
      </main>
    </div>
  );
}
