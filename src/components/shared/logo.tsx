import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  showSubtitle?: boolean;
  className?: string;
  inverted?: boolean;
}

export function Logo({
  href = "/",
  showSubtitle = false,
  className,
  inverted = false,
}: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105",
          inverted
            ? "bg-white text-brand-ink"
            : "bg-gradient-to-br from-brand to-indigo-700 text-white shadow-sm shadow-brand/25"
        )}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 18V6L12 12L20 6V18"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="18" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-lg font-bold tracking-tight",
            inverted ? "text-white" : "text-foreground"
          )}
        >
          Megthiran
        </span>
        {showSubtitle ? (
          <span
            className={cn(
              "mt-0.5 text-[11px] font-medium tracking-wide uppercase",
              inverted ? "text-indigo-200" : "text-muted-foreground"
            )}
          >
            Internship Portal
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
      aria-label="Megthiran Internship Management Portal home"
    >
      {content}
    </Link>
  );
}
