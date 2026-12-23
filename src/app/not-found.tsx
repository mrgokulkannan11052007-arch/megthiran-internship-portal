import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { PORTAL_META } from "@/data/landing";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16 text-center">
      <div className="mb-8">
        <Logo showSubtitle />
      </div>
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Error 404 · {PORTAL_META.projectId}
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-foreground">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This route doesn&apos;t exist yet or may have moved. Auth and dashboard
          pages (`/login`, `/register`, `/intern`, `/mentor`, `/admin`) are
          scheduled in Task T2.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/#domains"
            className={buttonVariants({ variant: "outline", size: "md" })}
          >
            Explore Domains
          </Link>
        </div>
      </div>
    </main>
  );
}
