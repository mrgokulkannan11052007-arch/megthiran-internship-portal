import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { roleDashboardPath, setSessionCookie } from "@/lib/auth";
import { LANDING_DOMAINS } from "@/data/landing";

const VALID_DOMAINS = new Set(LANDING_DOMAINS.map((d) => d.name));

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
      domain?: unknown;
      college?: unknown;
      portfolioUrl?: unknown;
      motivation?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const domain = typeof body.domain === "string" ? body.domain.trim() : "";
    const college = typeof body.college === "string" ? body.college.trim() : "";
    const portfolioUrl = typeof body.portfolioUrl === "string" ? body.portfolioUrl.trim() : "";
    const motivation = typeof body.motivation === "string" ? body.motivation.trim() : "";

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 },
      );
    }
    if (!domain || !VALID_DOMAINS.has(domain)) {
      return NextResponse.json(
        { error: "Please select a valid internship domain." },
        { status: 400 },
      );
    }

    if (portfolioUrl && !/^https?:\/\//i.test(portfolioUrl)) {
      return NextResponse.json(
        { error: "Portfolio URL must start with http:// or https://." },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "INTERN",
          isActive: true,
        },
        select: { id: true, name: true, email: true, role: true },
      });

      const intern = await tx.intern.create({
        data: {
          userId: user.id,
          domain,
          college: college || null,
          batch: "2027-Q1",
          status: "APPLIED",
        },
        select: { id: true },
      });

      const application = await tx.application.create({
        data: {
          internId: intern.id,
          domain,
          portfolioUrl: portfolioUrl || null,
          motivation: motivation || null,
          status: "PENDING",
        },
        select: { id: true },
      });

      await tx.activityLog.create({
        data: {
          actorId: user.id,
          action: "INTERN_REGISTERED",
          entityType: "Application",
          entityId: application.id,
          details: `${name} registered and applied for ${domain}.`,
          metadata: { domain },
        },
      });

      return user;
    });

    await setSessionCookie({
      userId: createdUser.id,
      role: createdUser.role,
      name: createdUser.name,
      email: createdUser.email,
    });

    return NextResponse.json(
      {
        user: createdUser,
        redirectTo: roleDashboardPath(createdUser.role),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to create your account right now. Please try again." },
      { status: 500 },
    );
  }
}
