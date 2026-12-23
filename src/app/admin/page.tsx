import type { Metadata } from "next";
import {
  Activity,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Users,
  UserCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AdminWorkbench } from "@/components/dashboard/admin-workbench";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Admin Command Center",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireSession(["ADMIN"]);

  const [
    userCount,
    mentorCount,
    internCount,
    pendingAppCount,
    taskCount,
    submissionCount,
    applications,
    mentors,
    interns,
    tasks,
    activityLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.mentor.count(),
    prisma.intern.count(),
    prisma.application.count({ where: { status: "PENDING" } }),
    prisma.task.count(),
    prisma.submission.count(),
    prisma.application.findMany({
      include: { intern: { include: { user: { select: { name: true, email: true } } } } },
      orderBy: { submittedAt: "desc" },
    }),
    prisma.mentor.findMany({
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { assignedInterns: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.intern.findMany({
      include: {
        user: { select: { name: true, email: true } },
        mentor: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.findMany({
      include: {
        mentor: { include: { user: { select: { name: true } } } },
        _count: { select: { submissions: true } },
      },
      orderBy: [{ domain: "asc" }, { weekNumber: "asc" }],
    }),
    prisma.activityLog.findMany({
      include: { actor: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  const kpis = [
    { label: "Total Users", value: userCount, icon: Users },
    { label: "Mentors", value: mentorCount, icon: UserCheck },
    { label: "Interns", value: internCount, icon: GraduationCap },
    { label: "Pending Apps", value: pendingAppCount, icon: FileText },
    { label: "Tasks", value: taskCount, icon: ClipboardCheck },
    { label: "Submissions", value: submissionCount, icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        userName={session.name}
        userEmail={session.email}
        role={session.role}
        workspaceTitle="Admin Command Center"
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Program Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            Review applications, allocate mentors, manage weekly tasks, and monitor analytics.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {kpis.map(({ label, value, icon: Icon }) => (
            <Card key={label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">{label}</span>
                  <Icon className="h-4 w-4 text-brand" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-foreground">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <AdminWorkbench
          applications={applications.map((a) => ({
            id: a.id,
            internName: a.intern.user.name,
            internEmail: a.intern.user.email,
            domain: a.domain,
            status: a.status,
            reviewNotes: a.reviewNotes,
            submittedAt: a.submittedAt.toISOString().slice(0, 10),
          }))}
          mentors={mentors.map((m) => ({
            id: m.id,
            name: m.user.name,
            title: m.title,
            expertise: m.expertise,
            assignedCount: m._count.assignedInterns,
            maxInterns: m.maxInterns,
            isAvailable: m.isAvailable,
          }))}
          interns={interns.map((i) => ({
            id: i.id,
            name: i.user.name,
            email: i.user.email,
            domain: i.domain,
            status: i.status,
            mentorId: i.mentorId,
            mentorName: i.mentor?.user.name ?? null,
          }))}
          tasks={tasks.map((t) => ({
            id: t.id,
            title: t.title,
            description: t.description,
            domain: t.domain,
            weekNumber: t.weekNumber,
            dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : null,
            maxScore: t.maxScore,
            status: t.status,
            mentorName: t.mentor?.user.name ?? null,
            submissionsCount: t._count.submissions,
          }))}
        />

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity Log</CardTitle>
            <CardDescription>Chronological record of portal actions.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {activityLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border p-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">{log.action}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {log.actor?.name ?? "System"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-foreground">{log.details ?? log.entityType}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {log.createdAt.toISOString().slice(0, 10)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
