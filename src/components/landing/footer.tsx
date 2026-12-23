import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { NAV_LINKS, PORTAL_META } from "@/data/landing";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <Logo showSubtitle />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {PORTAL_META.tagline}
            </p>
            <p className="inline-flex rounded-md border border-border bg-background px-2.5 py-1 font-mono text-xs text-muted">
              Project ID: {PORTAL_META.projectId}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Platform</h3>
            <ul className="space-y-2 text-sm text-muted">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Portal Access</h3>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link href="/register" className="transition-colors hover:text-foreground">
                  Intern Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-foreground">
                  Sign In (Intern / Mentor / Admin)
                </Link>
              </li>
            </ul>
            <p className="pt-2 text-xs text-muted-foreground">
              Built with Next.js App Router, TypeScript, Tailwind CSS, Prisma,
              PostgreSQL (Neon), Auth.js & Zod.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {PORTAL_META.fullName}. All rights reserved.
          </p>
          <p className="font-mono">{PORTAL_META.projectId}</p>
        </div>
      </div>
    </footer>
  );
}
