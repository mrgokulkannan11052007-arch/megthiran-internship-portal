import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "INTERN") {
      return NextResponse.json({ error: "Only interns can submit tasks." }, { status: 403 });
    }

    const body = (await request.json()) as {
      taskId?: unknown;
      githubUrl?: unknown;
      liveUrl?: unknown;
      notes?: unknown;
    };

    const taskId = typeof body.taskId === "string" ? body.taskId.trim() : "";
    const githubUrl = typeof body.githubUrl === "string" ? body.githubUrl.trim() : "";
    const liveUrl = typeof body.liveUrl === "string" ? body.liveUrl.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    if (!taskId) {
      return NextResponse.json({ error: "taskId is required." }, { status: 400 });
    }
    if (!githubUrl || !/^https?:\/\//i.test(githubUrl)) {
      return NextResponse.json(
        { error: "A valid GitHub repository URL (http/https) is required." },
        { status: 400 },
      );
    }
    if (liveUrl && !/^https?:\/\//i.test(liveUrl)) {
      return NextResponse.json(
        { error: "Live demo URL must start with http:// or https://." },
        { status: 400 },
      );
    }

    const intern = await prisma.intern.findUnique({ where: { userId: session.userId } });
    if (!intern) {
      return NextResponse.json({ error: "Intern profile not found." }, { status: 404 });
    }

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task || task.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Task not found or not published." }, { status: 404 });
    }
    if (intern.domain && task.domain !== intern.domain) {
      return NextResponse.json(
        { error: "This task does not belong to your assigned domain." },
        { status: 403 },
      );
    }

    const submission = await prisma.$transaction(async (tx) => {
      const saved = await tx.submission.upsert({
        where: { taskId_internId: { taskId, internId: intern.id } },
        update: {
          githubUrl,
          liveUrl: liveUrl || null,
          notes: notes || null,
          status: "SUBMITTED",
          submittedAt: new Date(),
        },
        create: {
          taskId,
          internId: intern.id,
          githubUrl,
          liveUrl: liveUrl || null,
          notes: notes || null,
          status: "SUBMITTED",
        },
      });

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: "SUBMISSION_SUBMITTED",
          entityType: "Submission",
          entityId: saved.id,
          details: `${session.name} submitted "${task.title}".`,
          metadata: { taskId, internId: intern.id },
        },
      });

      return saved;
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    console.error("Submit task error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to save submission." }, { status: 500 });
  }
}
