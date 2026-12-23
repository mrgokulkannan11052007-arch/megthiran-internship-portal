import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  variant?: "cards" | "table" | "page";
  count?: number;
  className?: string;
}

export function LoadingState({
  variant = "cards",
  count = 3,
  className,
}: LoadingStateProps) {
  if (variant === "table") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-border bg-surface p-6 space-y-4",
          className
        )}
        aria-busy="true"
        aria-label="Loading content"
      >
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="space-y-3 pt-2">
          {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="grid grid-cols-4 gap-4 py-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2 justify-self-end" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "page") {
    return (
      <div
        className={cn("mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10", className)}
        aria-busy="true"
        aria-label="Loading page"
      >
        <div className="space-y-4 max-w-2xl">
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border bg-surface p-6 space-y-4"
            >
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}
      aria-busy="true"
      aria-label="Loading items"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border bg-surface p-6 space-y-4"
        >
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
