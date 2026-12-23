import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { PrismaClient } from "@prisma/client";

const scrypt = promisify(scryptCallback);
const prisma = new PrismaClient();

/**
 * Matches the `scrypt$<saltHex>$<derivedKeyHex>` format verified by
 * `verifyPassword` in `src/lib/password.ts` (Auth.js v5 Credentials provider).
 */
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

function utcDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

async function main() {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.trim().length < 8) {
    throw new Error(
      "SEED_DEMO_PASSWORD must be set in .env (at least 8 characters) before seeding.",
    );
  }

  // Generate password hashes once per user (unique random salt each)
  const [adminHash, mentor1Hash, mentor2Hash, intern1Hash, intern2Hash, intern3Hash] =
    await Promise.all([
      hashPassword(demoPassword),
      hashPassword(demoPassword),
      hashPassword(demoPassword),
      hashPassword(demoPassword),
      hashPassword(demoPassword),
      hashPassword(demoPassword),
    ]);

  // ---------------------------------------------------------------------------
  // 1. Users (1 ADMIN, 2 MENTOR, 3 INTERN)
  // ---------------------------------------------------------------------------
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@megthiran.demo" },
    update: { name: "Arun Prasad", role: "ADMIN", isActive: true, passwordHash: adminHash },
    create: {
      id: "seed-user-admin-1",
      email: "admin@megthiran.demo",
      name: "Arun Prasad",
      role: "ADMIN",
      isActive: true,
      passwordHash: adminHash,
    },
  });

  const mentor1User = await prisma.user.upsert({
    where: { email: "mentor.fullstack@megthiran.demo" },
    update: { name: "Priya Nair", role: "MENTOR", isActive: true, passwordHash: mentor1Hash },
    create: {
      id: "seed-user-mentor-1",
      email: "mentor.fullstack@megthiran.demo",
      name: "Priya Nair",
      role: "MENTOR",
      isActive: true,
      passwordHash: mentor1Hash,
    },
  });

  const mentor2User = await prisma.user.upsert({
    where: { email: "mentor.data@megthiran.demo" },
    update: { name: "Karthik Sundaram", role: "MENTOR", isActive: true, passwordHash: mentor2Hash },
    create: {
      id: "seed-user-mentor-2",
      email: "mentor.data@megthiran.demo",
      name: "Karthik Sundaram",
      role: "MENTOR",
      isActive: true,
      passwordHash: mentor2Hash,
    },
  });

  const intern1User = await prisma.user.upsert({
    where: { email: "intern.ananya@megthiran.demo" },
    update: { name: "Ananya Krishnan", role: "INTERN", isActive: true, passwordHash: intern1Hash },
    create: {
      id: "seed-user-intern-1",
      email: "intern.ananya@megthiran.demo",
      name: "Ananya Krishnan",
      role: "INTERN",
      isActive: true,
      passwordHash: intern1Hash,
    },
  });

  const intern2User = await prisma.user.upsert({
    where: { email: "intern.rohan@megthiran.demo" },
    update: { name: "Rohan Verma", role: "INTERN", isActive: true, passwordHash: intern2Hash },
    create: {
      id: "seed-user-intern-2",
      email: "intern.rohan@megthiran.demo",
      name: "Rohan Verma",
      role: "INTERN",
      isActive: true,
      passwordHash: intern2Hash,
    },
  });

  const intern3User = await prisma.user.upsert({
    where: { email: "intern.meera@megthiran.demo" },
    update: { name: "Meera Subramanian", role: "INTERN", isActive: true, passwordHash: intern3Hash },
    create: {
      id: "seed-user-intern-3",
      email: "intern.meera@megthiran.demo",
      name: "Meera Subramanian",
      role: "INTERN",
      isActive: true,
      passwordHash: intern3Hash,
    },
  });

  // ---------------------------------------------------------------------------
  // 2. Mentors (2)
  // ---------------------------------------------------------------------------
  const mentor1 = await prisma.mentor.upsert({
    where: { userId: mentor1User.id },
    update: {
      title: "Senior Full-Stack Engineer",
      expertise: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
      bio: "Guides interns through production full-stack architecture and API security.",
      maxInterns: 12,
      isAvailable: true,
    },
    create: {
      id: "seed-mentor-1",
      userId: mentor1User.id,
      title: "Senior Full-Stack Engineer",
      expertise: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
      bio: "Guides interns through production full-stack architecture and API security.",
      maxInterns: 12,
      isAvailable: true,
    },
  });

  const mentor2 = await prisma.mentor.upsert({
    where: { userId: mentor2User.id },
    update: {
      title: "Lead Data Scientist",
      expertise: ["Python", "SQL", "Pandas", "Dashboards"],
      bio: "Mentors analytics and applied ML cohorts with real-world datasets.",
      maxInterns: 10,
      isAvailable: true,
    },
    create: {
      id: "seed-mentor-2",
      userId: mentor2User.id,
      title: "Lead Data Scientist",
      expertise: ["Python", "SQL", "Pandas", "Dashboards"],
      bio: "Mentors analytics and applied ML cohorts with real-world datasets.",
      maxInterns: 10,
      isAvailable: true,
    },
  });

  // ---------------------------------------------------------------------------
  // 3. Interns (3: 2 ACTIVE with mentors, 1 APPLIED pending mentor assignment)
  // ---------------------------------------------------------------------------
  const intern1 = await prisma.intern.upsert({
    where: { userId: intern1User.id },
    update: {
      mentorId: mentor1.id,
      domain: "Full-Stack Web Development",
      college: "Anna University",
      batch: "2026-Q4",
      status: "ACTIVE",
      startDate: utcDate("2026-12-01"),
      endDate: utcDate("2027-01-26"),
    },
    create: {
      id: "seed-intern-1",
      userId: intern1User.id,
      mentorId: mentor1.id,
      domain: "Full-Stack Web Development",
      college: "Anna University",
      batch: "2026-Q4",
      status: "ACTIVE",
      startDate: utcDate("2026-12-01"),
      endDate: utcDate("2027-01-26"),
    },
  });

  const intern2 = await prisma.intern.upsert({
    where: { userId: intern2User.id },
    update: {
      mentorId: mentor2.id,
      domain: "Data Science & Analytics",
      college: "PSG College of Technology",
      batch: "2026-Q4",
      status: "ACTIVE",
      startDate: utcDate("2026-12-01"),
      endDate: utcDate("2027-01-26"),
    },
    create: {
      id: "seed-intern-2",
      userId: intern2User.id,
      mentorId: mentor2.id,
      domain: "Data Science & Analytics",
      college: "PSG College of Technology",
      batch: "2026-Q4",
      status: "ACTIVE",
      startDate: utcDate("2026-12-01"),
      endDate: utcDate("2027-01-26"),
    },
  });

  const intern3 = await prisma.intern.upsert({
    where: { userId: intern3User.id },
    update: {
      mentorId: null,
      domain: "Frontend Engineering",
      college: "VIT Chennai",
      batch: "2027-Q1",
      status: "APPLIED",
    },
    create: {
      id: "seed-intern-3",
      userId: intern3User.id,
      mentorId: null,
      domain: "Frontend Engineering",
      college: "VIT Chennai",
      batch: "2027-Q1",
      status: "APPLIED",
    },
  });

  // ---------------------------------------------------------------------------
  // 4. Applications (3: 2 APPROVED, 1 PENDING)
  // ---------------------------------------------------------------------------
  const app1 = await prisma.application.upsert({
    where: { id: "seed-application-1" },
    update: {
      internId: intern1.id,
      domain: "Full-Stack Web Development",
      portfolioUrl: "https://github.com/ananya-demo",
      motivation: "Eager to build end-to-end Next.js and PostgreSQL applications.",
      status: "APPROVED",
      reviewNotes: "Strong TypeScript fundamentals and clean GitHub portfolio.",
      reviewedById: adminUser.id,
      reviewedAt: utcDate("2026-11-28"),
    },
    create: {
      id: "seed-application-1",
      internId: intern1.id,
      domain: "Full-Stack Web Development",
      portfolioUrl: "https://github.com/ananya-demo",
      motivation: "Eager to build end-to-end Next.js and PostgreSQL applications.",
      status: "APPROVED",
      reviewNotes: "Strong TypeScript fundamentals and clean GitHub portfolio.",
      reviewedById: adminUser.id,
      submittedAt: utcDate("2026-11-24"),
      reviewedAt: utcDate("2026-11-28"),
    },
  });

  await prisma.application.upsert({
    where: { id: "seed-application-2" },
    update: {
      internId: intern2.id,
      domain: "Data Science & Analytics",
      portfolioUrl: "https://github.com/rohan-demo",
      motivation: "Interested in SQL modeling, data cleaning, and interactive dashboards.",
      status: "APPROVED",
      reviewNotes: "Solid Python/Pandas projects; assigned to Data Science cohort.",
      reviewedById: adminUser.id,
      reviewedAt: utcDate("2026-11-29"),
    },
    create: {
      id: "seed-application-2",
      internId: intern2.id,
      domain: "Data Science & Analytics",
      portfolioUrl: "https://github.com/rohan-demo",
      motivation: "Interested in SQL modeling, data cleaning, and interactive dashboards.",
      status: "APPROVED",
      reviewNotes: "Solid Python/Pandas projects; assigned to Data Science cohort.",
      reviewedById: adminUser.id,
      submittedAt: utcDate("2026-11-25"),
      reviewedAt: utcDate("2026-11-29"),
    },
  });

  await prisma.application.upsert({
    where: { id: "seed-application-3" },
    update: {
      internId: intern3.id,
      domain: "Frontend Engineering",
      portfolioUrl: "https://github.com/meera-demo",
      motivation: "Want to deepen React accessibility and Tailwind CSS architecture skills.",
      status: "PENDING",
    },
    create: {
      id: "seed-application-3",
      internId: intern3.id,
      domain: "Frontend Engineering",
      portfolioUrl: "https://github.com/meera-demo",
      motivation: "Want to deepen React accessibility and Tailwind CSS architecture skills.",
      status: "PENDING",
      submittedAt: utcDate("2026-12-20"),
    },
  });

  // ---------------------------------------------------------------------------
  // 5. Tasks (3)
  // ---------------------------------------------------------------------------
  const task1 = await prisma.task.upsert({
    where: { id: "seed-task-1" },
    update: {
      title: "Week 1: Database Schema & Prisma Setup",
      description:
        "Design normalized PostgreSQL models, configure Neon pooled/direct URLs, and run your initial migration.",
      domain: "Full-Stack Web Development",
      weekNumber: 1,
      dueDate: utcDate("2026-12-10"),
      maxScore: 100,
      status: "PUBLISHED",
      createdById: adminUser.id,
      mentorId: mentor1.id,
    },
    create: {
      id: "seed-task-1",
      title: "Week 1: Database Schema & Prisma Setup",
      description:
        "Design normalized PostgreSQL models, configure Neon pooled/direct URLs, and run your initial migration.",
      domain: "Full-Stack Web Development",
      weekNumber: 1,
      dueDate: utcDate("2026-12-10"),
      maxScore: 100,
      status: "PUBLISHED",
      createdById: adminUser.id,
      mentorId: mentor1.id,
    },
  });

  const task2 = await prisma.task.upsert({
    where: { id: "seed-task-2" },
    update: {
      title: "Week 2: Role-Based Auth & API Routes",
      description:
        "Implement Auth.js Credentials login with JWT role claims and protected dashboard endpoints.",
      domain: "Full-Stack Web Development",
      weekNumber: 2,
      dueDate: utcDate("2026-12-24"),
      maxScore: 100,
      status: "PUBLISHED",
      createdById: adminUser.id,
      mentorId: mentor1.id,
    },
    create: {
      id: "seed-task-2",
      title: "Week 2: Role-Based Auth & API Routes",
      description:
        "Implement Auth.js Credentials login with JWT role claims and protected dashboard endpoints.",
      domain: "Full-Stack Web Development",
      weekNumber: 2,
      dueDate: utcDate("2026-12-24"),
      maxScore: 100,
      status: "PUBLISHED",
      createdById: adminUser.id,
      mentorId: mentor1.id,
    },
  });

  const task3 = await prisma.task.upsert({
    where: { id: "seed-task-3" },
    update: {
      title: "Week 1: Exploratory Data Analysis & SQL Queries",
      description:
        "Clean the sample cohort dataset with Pandas and write summary SQL queries for key KPIs.",
      domain: "Data Science & Analytics",
      weekNumber: 1,
      dueDate: utcDate("2026-12-12"),
      maxScore: 100,
      status: "PUBLISHED",
      createdById: adminUser.id,
      mentorId: mentor2.id,
    },
    create: {
      id: "seed-task-3",
      title: "Week 1: Exploratory Data Analysis & SQL Queries",
      description:
        "Clean the sample cohort dataset with Pandas and write summary SQL queries for key KPIs.",
      domain: "Data Science & Analytics",
      weekNumber: 1,
      dueDate: utcDate("2026-12-12"),
      maxScore: 100,
      status: "PUBLISHED",
      createdById: adminUser.id,
      mentorId: mentor2.id,
    },
  });

  // ---------------------------------------------------------------------------
  // 6. Submissions (3: 1 APPROVED, 1 REVISION_REQUESTED, 1 SUBMITTED)
  // ---------------------------------------------------------------------------
  await prisma.submission.upsert({
    where: { taskId_internId: { taskId: task1.id, internId: intern1.id } },
    update: {
      githubUrl: "https://github.com/ananya-demo/megthiran-week1",
      liveUrl: "https://ananya-week1.example.com",
      notes: "Completed 8 normalized Prisma models with Neon migration.",
      status: "APPROVED",
      score: 94,
      feedback: "Clean schema design with proper indexes and cascade rules.",
      reviewedById: mentor1.id,
      reviewedAt: utcDate("2026-12-11"),
    },
    create: {
      id: "seed-submission-1",
      taskId: task1.id,
      internId: intern1.id,
      githubUrl: "https://github.com/ananya-demo/megthiran-week1",
      liveUrl: "https://ananya-week1.example.com",
      notes: "Completed 8 normalized Prisma models with Neon migration.",
      status: "APPROVED",
      score: 94,
      feedback: "Clean schema design with proper indexes and cascade rules.",
      reviewedById: mentor1.id,
      submittedAt: utcDate("2026-12-09"),
      reviewedAt: utcDate("2026-12-11"),
    },
  });

  await prisma.submission.upsert({
    where: { taskId_internId: { taskId: task2.id, internId: intern1.id } },
    update: {
      githubUrl: "https://github.com/ananya-demo/megthiran-week2",
      notes: "Implemented login form and JWT callback; middleware guard pending.",
      status: "REVISION_REQUESTED",
      feedback: "Please add server-side role checks on all admin API handlers.",
      reviewedById: mentor1.id,
      reviewedAt: utcDate("2026-12-22"),
    },
    create: {
      id: "seed-submission-2",
      taskId: task2.id,
      internId: intern1.id,
      githubUrl: "https://github.com/ananya-demo/megthiran-week2",
      notes: "Implemented login form and JWT callback; middleware guard pending.",
      status: "REVISION_REQUESTED",
      feedback: "Please add server-side role checks on all admin API handlers.",
      reviewedById: mentor1.id,
      submittedAt: utcDate("2026-12-21"),
      reviewedAt: utcDate("2026-12-22"),
    },
  });

  await prisma.submission.upsert({
    where: { taskId_internId: { taskId: task3.id, internId: intern2.id } },
    update: {
      githubUrl: "https://github.com/rohan-demo/megthiran-eda",
      notes: "Notebook and SQL KPI report ready for mentor review.",
      status: "SUBMITTED",
    },
    create: {
      id: "seed-submission-3",
      taskId: task3.id,
      internId: intern2.id,
      githubUrl: "https://github.com/rohan-demo/megthiran-eda",
      notes: "Notebook and SQL KPI report ready for mentor review.",
      status: "SUBMITTED",
      submittedAt: utcDate("2026-12-12"),
    },
  });

  // ---------------------------------------------------------------------------
  // 7. Attendance (4 entries across 2 dates for the 2 active interns)
  // ---------------------------------------------------------------------------
  const attendanceSeed = [
    {
      id: "seed-attendance-1",
      internId: intern1.id,
      date: utcDate("2026-12-21"),
      status: "PRESENT" as const,
      notes: "Joined standup and completed schema walkthrough.",
      markedById: mentor1User.id,
    },
    {
      id: "seed-attendance-2",
      internId: intern1.id,
      date: utcDate("2026-12-22"),
      status: "LATE" as const,
      notes: "Joined 10 minutes late due to lab session.",
      markedById: mentor1User.id,
    },
    {
      id: "seed-attendance-3",
      internId: intern2.id,
      date: utcDate("2026-12-21"),
      status: "PRESENT" as const,
      notes: "Submitted EDA draft before deadline.",
      markedById: mentor2User.id,
    },
    {
      id: "seed-attendance-4",
      internId: intern2.id,
      date: utcDate("2026-12-22"),
      status: "PRESENT" as const,
      notes: "Participated in SQL query optimization review.",
      markedById: mentor2User.id,
    },
  ];

  for (const record of attendanceSeed) {
    await prisma.attendance.upsert({
      where: { internId_date: { internId: record.internId, date: record.date } },
      update: {
        status: record.status,
        notes: record.notes,
        markedById: record.markedById,
      },
      create: record,
    });
  }

  // ---------------------------------------------------------------------------
  // 8. ActivityLog (4 chronological entries)
  // ---------------------------------------------------------------------------
  const logsSeed = [
    {
      id: "seed-log-1",
      actorId: adminUser.id,
      action: "APPLICATION_APPROVED",
      entityType: "Application",
      entityId: app1.id,
      details: "Approved Ananya Krishnan for Full-Stack Web Development.",
      metadata: { domain: "Full-Stack Web Development", previousStatus: "PENDING" },
      createdAt: utcDate("2026-11-28"),
    },
    {
      id: "seed-log-2",
      actorId: adminUser.id,
      action: "MENTOR_ASSIGNED",
      entityType: "Intern",
      entityId: intern1.id,
      details: "Assigned Priya Nair as mentor for Ananya Krishnan.",
      metadata: { mentorId: mentor1.id },
      createdAt: utcDate("2026-11-28"),
    },
    {
      id: "seed-log-3",
      actorId: mentor1User.id,
      action: "SUBMISSION_APPROVED",
      entityType: "Submission",
      entityId: "seed-submission-1",
      details: "Scored Week 1 submission 94/100 and approved.",
      metadata: { score: 94, taskId: task1.id },
      createdAt: utcDate("2026-12-11"),
    },
    {
      id: "seed-log-4",
      actorId: mentor1User.id,
      action: "REVISION_REQUESTED",
      entityType: "Submission",
      entityId: "seed-submission-2",
      details: "Requested server-side role checks on Week 2 submission.",
      metadata: { taskId: task2.id },
      createdAt: utcDate("2026-12-22"),
    },
  ];

  for (const log of logsSeed) {
    await prisma.activityLog.upsert({
      where: { id: log.id },
      update: {
        actorId: log.actorId,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        details: log.details,
        metadata: log.metadata,
      },
      create: log,
    });
  }

  console.log("Seed completed successfully:");
  console.log("  Users: 6 (1 ADMIN, 2 MENTOR, 3 INTERN)");
  console.log("  Mentors: 2 | Interns: 3 | Applications: 3");
  console.log("  Tasks: 3 | Submissions: 3 | Attendance: 4 | ActivityLog: 4");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
