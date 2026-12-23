import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { SubmissionStatus } from "@prisma/client";

const ALLOWED_REVIEW_STATUSES = new Set<SubmissionStatus>([
  "UNDER_REVIEW",
  "REVISION_REQUESTED",
  "APPROVED",
  "REJECTED",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "MENTOR" && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: unknown;
      score?: unknown;
      feedback?: unknown;
    };

    const status = typeof body.status === "string" ? (body.status as SubmissionStatus) : null;
    if (!status || !ALLOWED_REVIEW_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid review status." }, { status: 400 });
    }

    const feedback = typeof body.feedback === "string" ? body.feedback.trim() : "";

    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        task: { select: { maxScore: true, title: true } },
        intern: { include: { user: { select: { name: true } } } },
      },
    });
    if (!submission) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    let reviewerMentorId: string | null = null;
    if (session.role === "MENTOR") {
      const mentor = await prisma.mentor.findUnique({ where: { userId: session.userId } });
      if (!mentor || submission.intern.mentorId !== mentor.id) {
        return NextResponse.json(
          { error: "You can only review submissions for your assigned interns." },
          { status: 403 },
        );
      }
      reviewerMentorId = mentor.id;
    }

    let score: number | null = submission.score;
    if (body.score !== undefined && body.score !== "" && body.score !== null) {
      const parsed = Number(body.score);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > submission.task.maxScore) {
        return NextResponse.json(
          { error: `Score must be an integer between 0 and ${submission.task.maxScore}.` },
          { status: 400 },
        );
      }
      score = parsed;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.submission.update({
        where: { id },
        data: {
          status,
          score,
          feedback: feedback || null,
          reviewedById: reviewerMentorId ?? submission.reviewedById,
          reviewedAt: new Date(),
        },
      });

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: `SUBMISSION_${status}`,
          entityType: "Submission",
          entityId: id,
          details: `Reviewed ${submission.intern.user.name}'s "${submission.task.title}" (${status}${score !== null ? `, ${score}/${submission.task.maxScore}` : ""}).`,
          metadata: { status, score },
        },
      });

      return result;
    });

    return NextResponse.json({ submission: updated });
  } catch (error) {
    console.error("Review submission error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to review submission." }, { status: 500 });
  }
}
