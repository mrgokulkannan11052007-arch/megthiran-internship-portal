export interface LandingDomain {
  id: string;
  name: string;
  category: "Engineering" | "Data & AI" | "Design" | "Cloud";
  durationWeeks: number;
  seatsTotal: number;
  seatsOpen: number;
  level: "Beginner" | "Intermediate";
  description: string;
  skills: string[];
  accent: string;
}

export interface StatItem {
  label: string;
  value: string;
  detail: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface RoleFeature {
  id: "intern" | "mentor" | "admin";
  title: string;
  subtitle: string;
  badge: string;
  highlights: string[];
  accentBg: string;
  accentText: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const PORTAL_META = {
  name: "Megthiran",
  fullName: "Megthiran Internship Management Portal",
  projectId: "26T-M2-FSWD-P01",
  tagline: "One centralized workspace for interns, mentors, and program administrators.",
} as const;

export const NAV_LINKS = [
  { label: "Domains", href: "#domains" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Roles", href: "#roles" },
  { label: "FAQ", href: "#faq" },
] as const;

export const HERO_STATS: StatItem[] = [
  {
    value: "6",
    label: "Internship Domains",
    detail: "Industry-aligned tracks with weekly milestones",
  },
  {
    value: "3",
    label: "Dedicated Portals",
    detail: "Role-secured views for Interns, Mentors & Admins",
  },
  {
    value: "100%",
    label: "Centralized Tracking",
    detail: "Applications, submissions & feedback in one place",
  },
  {
    value: "Real-Time",
    label: "Progress Visibility",
    detail: "Instant status updates, scores & activity logs",
  },
];

export const DOMAIN_CATEGORIES = [
  "All",
  "Engineering",
  "Data & AI",
  "Cloud",
  "Design",
] as const;

export const LANDING_DOMAINS: LandingDomain[] = [
  {
    id: "full-stack",
    name: "Full-Stack Web Development",
    category: "Engineering",
    durationWeeks: 8,
    seatsTotal: 40,
    seatsOpen: 14,
    level: "Intermediate",
    description:
      "Build production web apps with Next.js, TypeScript, REST APIs, PostgreSQL, and modern authentication workflows.",
    skills: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    accent: "from-indigo-500 to-violet-600",
  },
  {
    id: "frontend",
    name: "Frontend Engineering",
    category: "Engineering",
    durationWeeks: 6,
    seatsTotal: 35,
    seatsOpen: 11,
    level: "Beginner",
    description:
      "Craft accessible, responsive interfaces with React, component architecture, state management, and Tailwind CSS.",
    skills: ["React", "Tailwind CSS", "Accessibility", "REST APIs"],
    accent: "from-sky-500 to-indigo-500",
  },
  {
    id: "data-science",
    name: "Data Science & Analytics",
    category: "Data & AI",
    durationWeeks: 8,
    seatsTotal: 30,
    seatsOpen: 9,
    level: "Intermediate",
    description:
      "Transform raw datasets into actionable insights through Python, SQL modeling, visualization, and reporting.",
    skills: ["Python", "SQL", "Pandas", "Dashboards"],
    accent: "from-emerald-500 to-teal-600",
  },
  {
    id: "ai-ml",
    name: "Applied AI & ML",
    category: "Data & AI",
    durationWeeks: 10,
    seatsTotal: 25,
    seatsOpen: 7,
    level: "Intermediate",
    description:
      "Train, evaluate, and deploy practical machine learning pipelines and LLM-powered assistant features.",
    skills: ["Scikit-learn", "FastAPI", "Evaluation", "LLMs"],
    accent: "from-violet-500 to-fuchsia-600",
  },
  {
    id: "cloud-devops",
    name: "Cloud & DevOps",
    category: "Cloud",
    durationWeeks: 8,
    seatsTotal: 20,
    seatsOpen: 8,
    level: "Intermediate",
    description:
      "Automate CI/CD pipelines, containerize services, manage cloud environments, and monitor production reliability.",
    skills: ["Docker", "GitHub Actions", "Cloud", "Monitoring"],
    accent: "from-amber-500 to-orange-600",
  },
  {
    id: "ui-ux",
    name: "Product & UI/UX Design",
    category: "Design",
    durationWeeks: 6,
    seatsTotal: 25,
    seatsOpen: 10,
    level: "Beginner",
    description:
      "Design user journeys, wireframes, design systems, and interactive prototypes grounded in usability research.",
    skills: ["Figma", "Design Systems", "Prototyping", "UX Research"],
    accent: "from-rose-500 to-pink-600",
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Register & Pick a Domain",
    description:
      "Create your intern account, explore structured tracks, and submit your application with your portfolio and goals.",
  },
  {
    step: "02",
    title: "Review & Mentor Allocation",
    description:
      "Admins evaluate applications, approve qualified interns, and assign a dedicated mentor aligned with their track.",
  },
  {
    step: "03",
    title: "Complete Weekly Tasks",
    description:
      "Access curated project briefs by week and submit your GitHub repository, live demo link, and implementation notes.",
  },
  {
    step: "04",
    title: "Feedback & Progress Tracking",
    description:
      "Mentors score submissions and share actionable feedback while everyone tracks completion progress in real time.",
  },
];

export const ROLE_FEATURES: RoleFeature[] = [
  {
    id: "intern",
    title: "Intern Workspace",
    subtitle: "Apply, build, submit, and measure your growth every week.",
    badge: "Intern",
    highlights: [
      "Browse open domains and submit applications online",
      "Track application status from pending to approved",
      "Submit GitHub links, live demos, and project notes",
      "View mentor feedback, scores, and overall progress",
    ],
    accentBg: "bg-indigo-50 border-indigo-200/80",
    accentText: "text-brand",
  },
  {
    id: "mentor",
    title: "Mentor Workspace",
    subtitle: "Focus strictly on the interns assigned to your cohort.",
    badge: "Mentor",
    highlights: [
      "View assigned interns and their track milestones",
      "Inspect GitHub repositories and deployed previews",
      "Score submissions or request targeted revisions",
      "Leave structured feedback to guide real growth",
    ],
    accentBg: "bg-emerald-50 border-emerald-200/80",
    accentText: "text-emerald-700",
  },
  {
    id: "admin",
    title: "Admin Command Center",
    subtitle: "Manage the entire internship lifecycle with confidence.",
    badge: "Admin",
    highlights: [
      "Create, update, and archive domains and tasks",
      "Approve or reject applications with review notes",
      "Allocate mentors and balance cohort capacity",
      "Monitor analytics charts and full activity logs",
    ],
    accentBg: "bg-slate-100 border-slate-300/80",
    accentText: "text-slate-800",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does mentor assignment work?",
    answer:
      "Once an administrator approves an intern's application, they allocate an available mentor from the Admin dashboard. The intern immediately sees their assigned mentor, and the mentor gains scoped access to that intern's progress and submissions.",
  },
  {
    question: "What do interns submit for each task?",
    answer:
      "Each task submission includes a required GitHub repository URL, an optional live deployment link, and short implementation notes. If a mentor requests revisions, the intern can update and resubmit directly on the same task.",
  },
  {
    question: "How is role-based security enforced?",
    answer:
      "Permissions are enforced strictly on the server across middleware, layouts, and API route handlers—not just by hiding UI buttons. Interns only see their own work, mentors only see assigned interns, and admins control program-wide operations.",
  },
  {
    question: "Can administrators track cohort health in real time?",
    answer:
      "Yes. The Admin portal combines filterable tables, paginated records, analytics charts (applications by domain, approval breakdown, submission trends), and a chronological activity log for full accountability.",
  },
];
