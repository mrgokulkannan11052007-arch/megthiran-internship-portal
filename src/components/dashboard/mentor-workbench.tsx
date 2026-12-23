"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface MentorSubmissionRow {
  id: string;
  taskTitle: string;
  maxScore: number;
  internName: string;
  internEmail: string;
  githubUrl: string;
  liveUrl: string | null;
  notes: string | null;
  status: string;
  score: number | null;
  feedback: string | null;
}

export interface MentorInternRow {
  id: string;
  name: string;
  domain: string | null;
  attendance: Array<{ id: string; date: string; status: string }>;
}

const submissionVariant: Record<string, BadgeVariant> = {
  SUBMITTED: "primary",
  UNDER_REVIEW: "warning",
  REVISION_REQUESTED: "danger",
  APPROVED: "success",
  REJECTED: "danger",
};

export function MentorWorkbench({
  submissions,
  interns,
}: {
  submissions: MentorSubmissionRow[];
  interns: MentorInternRow[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busySubId, setBusySubId] = useState<string | null>(null);

  // Local review drafts keyed by submission ID
  const [drafts, setDrafts] = useState<
    Record<string, { status: string; score: string; feedback: string }>
  >(() =>
    Object.fromEntries(
      submissions.map((s) => [
        s.id,
        {
          status: s.status === "SUBMITTED" ? "APPROVED" : s.status,
          score: s.score !== null ? String(s.score) : "",
          feedback: s.feedback ?? "",
        },
      ]),
    ),
  );

  // Attendance form state
  const [attInternId, setAttInternId] = useState(interns[0]?.id ?? "");
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attStatus, setAttStatus] = useState("PRESENT");
  const [attNotes, setAttNotes] = useState("");
  const [markingAtt, setMarkingAtt] = useState(false);

  async function saveReview(subId: string) {
    const draft = drafts[subId];
    if (!draft) return;
    setBusySubId(subId);
    setMessage(null);
    try {
      const res = await fetch(`/api/submissions/${subId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draft.status,
          score: draft.score === "" ? null : Number(draft.score),
          feedback: draft.feedback,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Failed to save review." });
        return;
      }
      setMessage({ type: "ok", text: "Submission review saved." });
      router.refresh();
    } finally {
      setBusySubId(null);
    }
  }

  async function handleMarkAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!attInternId) return;
    setMarkingAtt(true);
    setMessage(null);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internId: attInternId,
          date: attDate,
          status: attStatus,
          notes: attNotes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Failed to mark attendance." });
        return;
      }
      setAttNotes("");
      setMessage({ type: "ok", text: "Attendance saved." });
      router.refresh();
    } finally {
      setMarkingAtt(false);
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

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Submissions Review Queue</CardTitle>
            <CardDescription>
              Score submissions, request revisions, and share feedback with assigned interns.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {submissions.map((sub) => {
              const draft = drafts[sub.id] ?? {
                status: "APPROVED",
                score: "",
                feedback: "",
              };
              return (
                <div key={sub.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{sub.taskTitle}</p>
                      <p className="text-xs text-muted">
                        {sub.internName} ({sub.internEmail})
                      </p>
                    </div>
                    <Badge variant={submissionVariant[sub.status] ?? "neutral"}>
                      {sub.status}
                    </Badge>
                  </div>

                  {sub.notes && <p className="mt-2 text-sm text-muted">{sub.notes}</p>}

                  <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium">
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
                  </div>

                  <div className="mt-4 grid gap-2.5 border-t border-border pt-3 sm:grid-cols-3">
                    <select
                      aria-label={`Review status for ${sub.internName}`}
                      value={draft.status}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [sub.id]: { ...draft, status: e.target.value },
                        }))
                      }
                      className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm outline-none focus:border-brand"
                    >
                      <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                      <option value="REVISION_REQUESTED">REVISION_REQUESTED</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>

                    <input
                      type="number"
                      min={0}
                      max={sub.maxScore}
                      placeholder={`Score (0-${sub.maxScore})`}
                      value={draft.score}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [sub.id]: { ...draft, score: e.target.value },
                        }))
                      }
                      className="h-9 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                    />

                    <Button
                      size="sm"
                      disabled={busySubId === sub.id}
                      onClick={() => saveReview(sub.id)}
                    >
                      {busySubId === sub.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Save review
                    </Button>
                  </div>

                  <input
                    type="text"
                    placeholder="Feedback for the intern..."
                    value={draft.feedback}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [sub.id]: { ...draft, feedback: e.target.value },
                      }))
                    }
                    className="mt-2 h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                  />
                </div>
              );
            })}
            {submissions.length === 0 && (
              <p className="py-6 text-center text-sm text-muted">
                No submissions from your assigned interns yet.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-emerald-600" />
                <CardTitle>Mark Attendance</CardTitle>
              </div>
              <CardDescription>Record or update daily attendance.</CardDescription>
            </CardHeader>
            <CardContent>
              {interns.length > 0 ? (
                <form onSubmit={handleMarkAttendance} className="space-y-3">
                  <select
                    value={attInternId}
                    onChange={(e) => setAttInternId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                  >
                    {interns.map((intern) => (
                      <option key={intern.id} value={intern.id}>
                        {intern.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    required
                    value={attDate}
                    onChange={(e) => setAttDate(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                  />
                  <select
                    value={attStatus}
                    onChange={(e) => setAttStatus(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                  >
                    <option value="PRESENT">PRESENT</option>
                    <option value="LATE">LATE</option>
                    <option value="ABSENT">ABSENT</option>
                    <option value="EXCUSED">EXCUSED</option>
                  </select>
                  <input
                    type="text"
                    value={attNotes}
                    onChange={(e) => setAttNotes(e.target.value)}
                    placeholder="Optional note..."
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-brand"
                  />
                  <Button type="submit" className="w-full" disabled={markingAtt}>
                    {markingAtt && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save attendance
                  </Button>
                </form>
              ) : (
                <p className="text-sm text-muted">No interns assigned yet.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assigned Interns</CardTitle>
              <CardDescription>Recent attendance snapshot.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {interns.map((intern) => (
                <div
                  key={intern.id}
                  className="rounded-xl border border-border bg-surface-muted/40 p-3.5"
                >
                  <p className="text-sm font-semibold text-foreground">{intern.name}</p>
                  <p className="text-xs text-muted">{intern.domain ?? "Unassigned domain"}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {intern.attendance.slice(0, 3).map((att) => (
                      <Badge
                        key={att.id}
                        variant={att.status === "PRESENT" ? "success" : "warning"}
                      >
                        {att.date.slice(5, 10)}: {att.status}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
