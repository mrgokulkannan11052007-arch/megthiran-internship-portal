import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PORTAL_META } from "@/data/landing";

export function CtaBanner() {
  return (
    <section className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-ink via-indigo-950 to-brand px-6 py-14 text-center shadow-xl sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs text-indigo-100">
              {PORTAL_META.projectId}
            </span>
            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to streamline your internship cohort?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-indigo-100/90 sm:text-lg">
              Register as an intern to pick your domain, or sign in to review
              applications, mentor submissions, and track progress.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className={buttonVariants({
                  size: "lg",
                  className: "w-full bg-white text-brand-ink hover:bg-indigo-50 sm:w-auto",
                })}
              >
                Create Intern Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "w-full border-white/30 bg-white/5 text-white hover:bg-white/15 hover:border-white/50 sm:w-auto",
                })}
              >
                Sign In to Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
