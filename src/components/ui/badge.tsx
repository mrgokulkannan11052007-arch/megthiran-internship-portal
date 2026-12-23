import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "outline";

const badgeStyles: Record<BadgeVariant, string> = {
  default: "bg-slate-900 text-white",
  primary: "bg-brand-soft text-brand border border-indigo-200/70",
  success: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
  warning: "bg-amber-50 text-amber-700 border border-amber-200/70",
  danger: "bg-rose-50 text-rose-700 border border-rose-200/70",
  neutral: "bg-surface-muted text-muted border border-border",
  outline: "bg-transparent text-foreground border border-border",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
