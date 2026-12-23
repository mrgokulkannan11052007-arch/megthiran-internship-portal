import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { ApplicationStatus } from "@prisma/client";

const ALLOWED_STATUSES = new Set<ApplicationStatus>([
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "WITHDRAWN",
]);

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
      reviewNotes?: unknown;
    };

    const status = typeof body.status === "string" ? (body.status as ApplicationStatus) : null;
    const reviewNotes = typeof body.reviewNotes === "string" ? body.reviewNotes.trim() : undefined;

    if (!status || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid application status." }, { status: 400 });
    }

    const existing = await prisma.application.findUnique({
      where: { id },
      include: { intern: { include: { user: { select: { name: true } } } } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id },
        data: {
          status,
          reviewNotes: reviewNotes !== undefined ? reviewNotes || null : existing.reviewNotes,
          reviewedById: session.userId,
          reviewedAt: new Date(),
        },
      });

      if (status === "APPROVED") {
        await tx.intern.update({
          where: { id: existing.internId },
          data: {
            status: "ACTIVE",
            domain: existing.domain,
            startDate: existing.intern.startDate ?? new Date(),
          },
        });
      } else if (status === "WITHDRAWN") {
        await tx.intern.update({
          where: { id: existing.internId },
          data: { status: "WITHDRAWN" },
        });
      }

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: `APPLICATION_${status}`,
          entityType: "Application",
          entityId: id,
          details: `Set ${existing.intern.user.name}'s ${existing.domain} application to ${status}.`,
          metadata: { previousStatus: existing.status, newStatus: status },
        },
      });

      return app;
    });

    return NextResponse.json({ application: updated });
  } catch (error) {
    console.error("Update application error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to update application." }, { status: 500 });
  }
}
