"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, ExternalLink, Loader2, Send } from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface InternTaskItem {
  id: string;
  title: string;
  description: string;
  weekNumber: number;
  dueDate: string | null;
  maxScore: number;
  submission: {
    githubUrl: string;
    liveUrl: string | null;
    notes: string | null;
    status: string;
    score: number | null;
    feedback: string | null;
  } | null;
}

const statusVariant: Record<string, BadgeVariant> = {
  SUBMITTED: "primary",
  UNDER_REVIEW: "warning",
  REVISION_REQUESTED: "danger",
  APPROVED: "success",
  REJECTED: "danger",
};

export function InternTasksPanel({ tasks }: { tasks: InternTaskItem[] }) {
  const router = useRouter();
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function openForm(task: InternTaskItem) {
    setMessage(null);
    setOpenTaskId(task.id);
    setGithubUrl(task.submission?.githubUrl ?? "");
    setLiveUrl(task.submission?.liveUrl ?? "");
    setNotes(task.submission?.notes ?? "");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>, taskId: string) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, githubUrl, liveUrl, notes }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Failed to submit task." });
        return;
      }
      setOpenTaskId(null);
      setMessage({ type: "ok", text: "Submission saved and sent for mentor review." });
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      {message && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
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

      {tasks.map((task) => {
        const sub = task.submission;
        const isOpen = openTaskId === task.id;
        return (
          <div key={task.id} className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-foreground">{task.title}</p>
                <p className="mt-0.5 text-xs text-muted">
                  Week {task.weekNumber}
                  {task.dueDate ? ` · Due ${task.dueDate}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {sub?.score !== null && sub?.score !== undefined && (
                  <Badge variant="outline">
                    {sub.score}/{task.maxScore}
                  </Badge>
                )}
                <Badge variant={sub ? (statusVariant[sub.status] ?? "neutral") : "neutral"}>
                  {sub ? sub.status : "NOT SUBMITTED"}
                </Badge>
              </div>
            </div>

            <p className="mt-2 text-sm text-muted">{task.description}</p>

            {sub?.feedback && (
              <p className="mt-2 rounded-lg bg-surface-muted/70 px-3 py-2 text-xs text-foreground">
                <span className="font-semibold">Mentor feedback:</span> {sub.feedback}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3 text-xs font-medium">
                {sub && (
                  <>
                    <a
                      href={sub.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-brand hover:underline"
                    >
                      GitHub Repo <ExternalLink className="h-3 w-3" />
                    </a>
                    {sub.liveUrl && (
                      <a
                        href={sub.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                      >
                        Live Demo <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </>
                )}
              </div>

              <Button
                size="sm"
                variant={sub ? "outline" : "primary"}
                onClick={() => (isOpen ? setOpenTaskId(null) : openForm(task))}
              >
                {isOpen ? "Cancel" : sub ? "Update / Resubmit" : "Submit task"}
              </Button>
            </div>

            {isOpen && (
              <form
                onSubmit={(e) => handleSubmit(e, task.id)}
                className="mt-4 space-y-2.5 border-t border-border pt-3"
              >
                <input
                  type="url"
                  required
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/repo"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                />
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="Live demo URL (optional)"
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Implementation notes (optional)"
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-brand"
                />
                <Button type="submit" size="sm" disabled={submitting}>
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send submission
                </Button>
              </form>
            )}
          </div>
        );
      })}

      {tasks.length === 0 && (
        <p className="py-6 text-center text-sm text-muted">
          No tasks have been published for your domain yet.
        </p>
      )}
    </div>
  );
}
