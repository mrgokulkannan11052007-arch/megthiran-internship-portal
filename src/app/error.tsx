"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { Logo } from "@/components/shared/logo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16">
      <div className="mb-8">
        <Logo showSubtitle />
      </div>
      <div className="w-full max-w-lg">
        <ErrorState
          title="We hit an unexpected error"
          description="Something prevented this page from rendering properly. You can retry without losing your place."
          onRetry={reset}
        />
      </div>
    </main>
  );
}
