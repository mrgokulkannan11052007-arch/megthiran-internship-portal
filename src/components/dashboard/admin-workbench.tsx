"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LANDING_DOMAINS } from "@/data/landing";

export interface AdminApplicationRow {
  id: string;
  internName: string;
  internEmail: string;
  domain: string;
  status: string;
  reviewNotes: string | null;
  submittedAt: string;
}

export interface AdminMentorRow {
  id: string;
  name: string;
  title: string | null;
  expertise: string[];
  assignedCount: number;
  maxInterns: number;
  isAvailable: boolean;
}

export interface AdminInternRow {
  id: string;
  name: string;
  email: string;
  domain: string | null;
  status: string;
  mentorId: string | null;
  mentorName: string | null;
}

export interface AdminTaskRow {
  id: string;
  title: string;
  description: string;
  domain: string;
  weekNumber: number;
  dueDate: string | null;
  maxScore: number;
  status: string;
  mentorName: string | null;
  submissionsCount: number;
}

const appStatusVariant: Record<string, BadgeVariant> = {
  PENDING: "warning",
  UNDER_REVIEW: "primary",
  APPROVED: "success",
  REJECTED: "danger",
  WITHDRAWN: "neutral",
};

const internStatusVariant: Record<string, BadgeVariant> = {
  APPLIED: "warning",
  ACTIVE: "success",
  COMPLETED: "primary",
  WITHDRAWN: "neutral",
};

export function AdminWorkbench({
  applications,
  mentors,
  interns,
  tasks,
}: {
  applications: AdminApplicationRow[];
  mentors: AdminMentorRow[];
  interns: AdminInternRow[];
  tasks: AdminTaskRow[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Search & filter state
  const [search, setSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");
  const [domainFilter, setDomainFilter] = useState("ALL");

  // New task form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [domain, setDomain] = useState<string>(LANDING_DOMAINS[0].name);
  const [weekNumber, setWeekNumber] = useState("3");
  const [dueDate, setDueDate] = useState("");
  const [maxScore, setMaxScore] = useState("100");
  const [taskMentorId, setTaskMentorId] = useState("");
  const [creatingTask, setCreatingTask] = useState(false);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (appStatusFilter !== "ALL" && app.status !== appStatusFilter) return false;
      if (domainFilter !== "ALL" && app.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        app.internName.toLowerCase().includes(q) ||
        app.internEmail.toLowerCase().includes(q) ||
        app.domain.toLowerCase().includes(q)
      );
    });
  }, [applications, search, appStatusFilter, domainFilter]);

  const filteredInterns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return interns.filter((intern) => {
      if (domainFilter !== "ALL" && intern.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        intern.name.toLowerCase().includes(q) ||
        intern.email.toLowerCase().includes(q) ||
        (intern.domain ?? "").toLowerCase().includes(q)
      );
    });
  }, [interns, search, domainFilter]);

  // Analytics derived from live DB records
  const domainCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const app of applications) {
      counts.set(app.domain, (counts.get(app.domain) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [applications]);

  const maxDomainCount = Math.max(1, ...domainCounts.map(([, c]) => c));

  async function updateApplicationStatus(id: string, status: string) {
    setBusyId(`app-${id}`);
    setMessage(null);
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Failed to update application." });
        return;
      }
      setMessage({ type: "ok", text: `Application updated to ${status}.` });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function assignMentor(internId: string, mentorId: string) {
    setBusyId(`intern-${internId}`);
    setMessage(null);
    try {
      const res = await fetch(`/api/interns/${internId}/mentor`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mentorId: mentorId || null }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Failed to assign mentor." });
        return;
      }
      setMessage({ type: "ok", text: mentorId ? "Mentor assigned." : "Mentor unassigned." });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingTask(true);
    setMessage(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          domain,
          weekNumber: Number(weekNumber),
          dueDate: dueDate || null,
          maxScore: Number(maxScore),
          mentorId: taskMentorId || null,
          status: "PUBLISHED",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Failed to create task." });
        return;
      }
      setTitle("");
      setDescription("");
      setDueDate("");
      setMessage({ type: "ok", text: "Task created and published." });
      router.refresh();
    } finally {
      setCreatingTask(false);
    }
  }

  async function toggleTaskStatus(taskId: string, nextStatus: string) {
    setBusyId(`task-${taskId}`);
    setMessage(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        setMessage({ type: "err", text: "Failed to update task status." });
        return;
      }
      setMessage({ type: "ok", text: `Task set to ${nextStatus}.` });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function deleteTask(taskId: string) {
    setBusyId(`del-${taskId}`);
    setMessage(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (!res.ok) {
        setMessage({ type: "err", text: "Failed to delete task." });
        return;
      }
      setMessage({ type: "ok", text: "Task deleted." });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {message.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search interns, applicants, email, or domain..."
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-foreground outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <select
            value={appStatusFilter}
            onChange={(e) => setAppStatusFilter(e.target.value)}
            aria-label="Filter applications by status"
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-brand"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter by domain"
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-brand"
          >
            <option value="ALL">All Domains</option>
            {LANDING_DOMAINS.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {/* Applications & Analytics */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Applications Review ({filteredApps.length})</CardTitle>
            <CardDescription>Approve or reject applications directly against Neon.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="pb-2.5 font-medium">Applicant</th>
                  <th className="pb-2.5 font-medium">Domain</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3">
                      <p className="font-medium text-foreground">{app.internName}</p>
                      <p className="text-xs text-muted-foreground">{app.internEmail}</p>
                    </td>
                    <td className="py-3 text-muted">{app.domain}</td>
                    <td className="py-3">
                      <Badge variant={appStatusVariant[app.status] ?? "neutral"}>
                        {app.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {app.status !== "APPROVED" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busyId === `app-${app.id}`}
                            onClick={() => updateApplicationStatus(app.id, "APPROVED")}
                          >
                            Approve
                          </Button>
                        )}
                        {app.status !== "REJECTED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === `app-${app.id}`}
                            onClick={() => updateApplicationStatus(app.id, "REJECTED")}
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredApps.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-muted">
                      No matching applications.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-brand" />
              <CardTitle>Applications by Domain</CardTitle>
            </div>
            <CardDescription>Live distribution from PostgreSQL.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {domainCounts.map(([name, count]) => (
              <div key={name}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">{name}</span>
                  <span className="text-muted-foreground">{count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-brand transition-all"
                    style={{ width: `${Math.round((count / maxDomainCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
            {domainCounts.length === 0 && (
              <p className="text-sm text-muted">No application data yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mentor Allocation */}
      <Card>
        <CardHeader>
          <CardTitle>Intern Directory & Mentor Allocation ({filteredInterns.length})</CardTitle>
          <CardDescription>Assign or unassign mentors while respecting cohort capacity.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2.5 font-medium">Intern</th>
                <th className="pb-2.5 font-medium">Domain</th>
                <th className="pb-2.5 font-medium">Status</th>
                <th className="pb-2.5 font-medium">Assigned Mentor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredInterns.map((intern) => (
                <tr key={intern.id}>
                  <td className="py-3">
                    <p className="font-medium text-foreground">{intern.name}</p>
                    <p className="text-xs text-muted-foreground">{intern.email}</p>
                  </td>
                  <td className="py-3 text-muted">{intern.domain ?? "—"}</td>
                  <td className="py-3">
                    <Badge variant={internStatusVariant[intern.status] ?? "neutral"}>
                      {intern.status}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <select
                      aria-label={`Assign mentor for ${intern.name}`}
                      value={intern.mentorId ?? ""}
                      disabled={busyId === `intern-${intern.id}`}
                      onChange={(e) => assignMentor(intern.id, e.target.value)}
                      className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm text-foreground outline-none focus:border-brand"
                    >
                      <option value="">Unassigned</option>
                      {mentors.map((mentor) => (
                        <option key={mentor.id} value={mentor.id}>
                          {mentor.name} ({mentor.assignedCount}/{mentor.maxInterns})
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Task Creation & Management */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Create Weekly Task</CardTitle>
            <CardDescription>Publish a new brief to interns in a domain.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title (e.g., Week 3: REST APIs)"
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
              />
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Task brief and acceptance criteria..."
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand"
              />
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
              >
                {LANDING_DOMAINS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={1}
                  max={52}
                  required
                  value={weekNumber}
                  onChange={(e) => setWeekNumber(e.target.value)}
                  placeholder="Week"
                  className="h-10 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                />
                <input
                  type="number"
                  min={1}
                  max={1000}
                  required
                  value={maxScore}
                  onChange={(e) => setMaxScore(e.target.value)}
                  placeholder="Max score"
                  className="h-10 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                />
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
              />
              <select
                value={taskMentorId}
                onChange={(e) => setTaskMentorId(e.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
              >
                <option value="">No specific mentor</option>
                {mentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.id}>
                    {mentor.name}
                  </option>
                ))}
              </select>
              <Button type="submit" className="w-full" disabled={creatingTask}>
                {creatingTask ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Publish task
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tasks Management ({tasks.length})</CardTitle>
            <CardDescription>Archive, publish, or remove domain tasks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border p-4"
              >
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">{task.title}</p>
                    <Badge variant={task.status === "PUBLISHED" ? "success" : "neutral"}>
                      {task.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {task.domain} · Week {task.weekNumber} · Max {task.maxScore} pts ·{" "}
                    {task.submissionsCount} submission(s)
                  </p>
                  <p className="mt-1.5 text-sm text-muted">{task.description}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === `task-${task.id}`}
                    onClick={() =>
                      toggleTaskStatus(
                        task.id,
                        task.status === "PUBLISHED" ? "ARCHIVED" : "PUBLISHED",
                      )
                    }
                  >
                    {task.status === "PUBLISHED" ? "Archive" : "Publish"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${task.title}`}
                    disabled={busyId === `del-${task.id}`}
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
