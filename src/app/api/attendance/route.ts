import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { AttendanceStatus } from "@prisma/client";

const ALLOWED_STATUSES = new Set<AttendanceStatus>([
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
]);

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (session.role !== "MENTOR" && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      internId?: unknown;
      date?: unknown;
      status?: unknown;
      notes?: unknown;
    };

    const internId = typeof body.internId === "string" ? body.internId.trim() : "";
    const dateStr = typeof body.date === "string" ? body.date.trim() : "";
    const status = typeof body.status === "string" ? (body.status as AttendanceStatus) : null;
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    if (!internId) {
      return NextResponse.json({ error: "internId is required." }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return NextResponse.json({ error: "Date must be in YYYY-MM-DD format." }, { status: 400 });
    }
    if (!status || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid attendance status." }, { status: 400 });
    }

    const intern = await prisma.intern.findUnique({
      where: { id: internId },
      include: { user: { select: { name: true } } },
    });
    if (!intern) {
      return NextResponse.json({ error: "Intern not found." }, { status: 404 });
    }

    if (session.role === "MENTOR") {
      const mentor = await prisma.mentor.findUnique({ where: { userId: session.userId } });
      if (!mentor || intern.mentorId !== mentor.id) {
        return NextResponse.json(
          { error: "You can only mark attendance for your assigned interns." },
          { status: 403 },
        );
      }
    }

    const date = new Date(`${dateStr}T00:00:00.000Z`);

    const attendance = await prisma.$transaction(async (tx) => {
      const saved = await tx.attendance.upsert({
        where: { internId_date: { internId, date } },
        update: {
          status,
          notes: notes || null,
          markedById: session.userId,
        },
        create: {
          internId,
          date,
          status,
          notes: notes || null,
          markedById: session.userId,
        },
      });

      await tx.activityLog.create({
        data: {
          actorId: session.userId,
          action: "ATTENDANCE_MARKED",
          entityType: "Attendance",
          entityId: saved.id,
          details: `Marked ${intern.user.name} as ${status} on ${dateStr}.`,
          metadata: { date: dateStr, status },
        },
      });

      return saved;
    });

    return NextResponse.json({ attendance }, { status: 201 });
  } catch (error) {
    console.error("Mark attendance error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Failed to mark attendance." }, { status: 500 });
  }
}
