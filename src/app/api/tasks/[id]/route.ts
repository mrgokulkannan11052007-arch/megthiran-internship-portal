import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { TaskStatus } from "@prisma/client";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: unknown;
      title?: unknown;
      description?: unknown;
    };

    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const status =
      body.status === "DRAFT" || body.status === "PUBLISHED" || body.status === "ARCHIVED"
        ? (body.status as TaskStatus)
        : existing.status;

    const task = await prisma.$transaction(async (tx) => {
      const updated = await tx.task.update({
        where: { id },
        data: {
          status,
          title: typeof body.title === "string" && body.title.trim() ? body.title.trim() : existing.title,
          description:
            typeof body.description === "string" && body.description.trim()
              ? body.description.trim()
              : existing.description,
        },
      });

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: "TASK_UPDATED",
          entityType: "Task",
          entityId: id,
          details: `Updated task "${updated.title}" (status: ${updated.status}).`,
          metadata: { previousStatus: existing.status, newStatus: updated.status },
        },
      });

      return updated;
    });

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Update task error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to update task." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.task.delete({ where: { id } });
      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: "TASK_DELETED",
          entityType: "Task",
          entityId: id,
          details: `Deleted task "${existing.title}".`,
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete task error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to delete task." }, { status: 500 });
  }
}
