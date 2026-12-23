import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { TaskStatus } from "@prisma/client";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tasks = await prisma.task.findMany({
    orderBy: [{ domain: "asc" }, { weekNumber: "asc" }],
    include: {
      mentor: { include: { user: { select: { name: true } } } },
      _count: { select: { submissions: true } },
    },
  });

  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      title?: unknown;
      description?: unknown;
      domain?: unknown;
      weekNumber?: unknown;
      dueDate?: unknown;
      maxScore?: unknown;
      status?: unknown;
      mentorId?: unknown;
    };

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const domain = typeof body.domain === "string" ? body.domain.trim() : "";
    const weekNumber = Number(body.weekNumber);
    const maxScore = body.maxScore !== undefined ? Number(body.maxScore) : 100;
    const status =
      body.status === "DRAFT" || body.status === "PUBLISHED" || body.status === "ARCHIVED"
        ? (body.status as TaskStatus)
        : "PUBLISHED";
    const mentorId =
      typeof body.mentorId === "string" && body.mentorId.trim() ? body.mentorId.trim() : null;
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? new Date(`${body.dueDate.trim()}T00:00:00.000Z`)
        : null;

    if (!title || title.length < 3) {
      return NextResponse.json({ error: "Task title is required (min 3 chars)." }, { status: 400 });
    }
    if (!description || description.length < 5) {
      return NextResponse.json({ error: "Task description is required." }, { status: 400 });
    }
    if (!domain) {
      return NextResponse.json({ error: "Domain is required." }, { status: 400 });
    }
    if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 52) {
      return NextResponse.json({ error: "Week number must be between 1 and 52." }, { status: 400 });
    }
    if (!Number.isInteger(maxScore) || maxScore < 1 || maxScore > 1000) {
      return NextResponse.json({ error: "Max score must be between 1 and 1000." }, { status: 400 });
    }
    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
    }

    const task = await prisma.$transaction(async (tx) => {
      const created = await tx.task.create({
        data: {
          title,
          description,
          domain,
          weekNumber,
          dueDate,
          maxScore,
          status,
          createdById: session.userId,
          mentorId,
        },
      });

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: "TASK_CREATED",
          entityType: "Task",
          entityId: created.id,
          details: `Created task "${title}" for ${domain} (Week ${weekNumber}).`,
          metadata: { domain, weekNumber, status },
        },
      });

      return created;
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error("Create task error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to create task." }, { status: 500 });
  }
}
