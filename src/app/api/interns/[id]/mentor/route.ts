import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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
    const body = (await request.json()) as { mentorId?: unknown };
    const mentorId =
      body.mentorId === null || body.mentorId === ""
        ? null
        : typeof body.mentorId === "string"
          ? body.mentorId
          : undefined;

    if (mentorId === undefined) {
      return NextResponse.json({ error: "Invalid mentorId." }, { status: 400 });
    }

    const intern = await prisma.intern.findUnique({
      where: { id },
      include: { user: { select: { name: true } } },
    });
    if (!intern) {
      return NextResponse.json({ error: "Intern not found." }, { status: 404 });
    }

    let mentorName: string | null = null;
    if (mentorId) {
      const mentor = await prisma.mentor.findUnique({
        where: { id: mentorId },
        include: {
          user: { select: { name: true } },
          _count: { select: { assignedInterns: true } },
        },
      });
      if (!mentor) {
        return NextResponse.json({ error: "Mentor not found." }, { status: 404 });
      }
      if (
        intern.mentorId !== mentorId &&
        mentor._count.assignedInterns >= mentor.maxInterns
      ) {
        return NextResponse.json(
          { error: `${mentor.user.name} has reached maximum intern capacity.` },
          { status: 409 },
        );
      }
      mentorName = mentor.user.name;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.intern.update({
        where: { id },
        data: { mentorId },
      });

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: mentorId ? "MENTOR_ASSIGNED" : "MENTOR_UNASSIGNED",
          entityType: "Intern",
          entityId: id,
          details: mentorId
            ? `Assigned ${mentorName} as mentor for ${intern.user.name}.`
            : `Unassigned mentor from ${intern.user.name}.`,
          metadata: { previousMentorId: intern.mentorId, newMentorId: mentorId },
        },
      });

      return result;
    });

    return NextResponse.json({ intern: updated });
  } catch (error) {
    console.error("Assign mentor error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to update mentor assignment." }, { status: 500 });
  }
}
