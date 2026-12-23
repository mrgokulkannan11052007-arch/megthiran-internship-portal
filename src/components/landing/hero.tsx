import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  GitBranch,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PORTAL_META } from "@/data/landing";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/70 bg-surface">
      <div
        className="bg-hero-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_80%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 right-[-6rem] h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-[-6rem] h-80 w-80 rounded-full bg-emerald-200/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
        {/* Left copy */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" className="py-1 px-3">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Cohort Management Platform
            </Badge>
            <span className="rounded-full border border-border bg-surface/90 px-3 py-1 font-mono text-xs text-muted">
              {PORTAL_META.projectId}
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
            Run every internship{" "}
            <span className="bg-gradient-to-r from-brand to-indigo-500 bg-clip-text text-transparent">
              from application to completion
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Megthiran brings intern registration, domain selection, mentor
            allocation, project submissions, and progress analytics into one
            clean, role-secured dashboard.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className={buttonVariants({ variant: "primary", size: "lg" })}
            >
              Get Started as Intern
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#domains"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Explore Domains
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted">
            {[
              "Server-enforced RBAC",
              "Mentor review workflow",
              "Mobile-ready dashboards",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right dashboard preview card */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-slate-900/5">
              {/* Mock window bar */}
              <div className="flex items-center justify-between border-b border-border bg-surface-muted/70 px-4 py-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  megthiran.app/intern
                </span>
                <Badge variant="success">Live Preview</Badge>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                {/* Summary row */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Status
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-emerald-700 sm:text-base">
                      Approved
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Tasks Done
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-foreground sm:text-base">
                      6 / 8
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Avg Score
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-brand sm:text-base">
                      92 / 100
                    </p>
                  </div>
                </div>

                {/* Progress meter */}
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-foreground">
                      Full-Stack Web Development
                    </span>
                    <span className="font-mono text-xs font-semibold text-brand">
                      75%
                    </span>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full w-3/4 rounded-full bg-gradient-to-r from-brand to-indigo-500"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                    <UserCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Mentor assigned: <span className="font-medium text-foreground">Ananya Rao</span>
                  </p>
                </div>

                {/* Recent task rows */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Recent Submissions
                  </p>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          Week 5: REST API & Validation
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Score: 95/100 · Feedback added
                        </p>
                      </div>
                    </div>
                    <Badge variant="success">Approved</Badge>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                        <GitBranch className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          Week 6: Dashboard Analytics
                        </p>
                        <p className="text-xs text-muted-foreground">
                          GitHub + live link submitted
                        </p>
                      </div>
                    </div>
                    <Badge variant="warning">In Review</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
