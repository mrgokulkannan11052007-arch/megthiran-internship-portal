"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";
import type { Role } from "@prisma/client";
import { Logo } from "@/components/shared/logo";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const roleBadgeVariant: Record<Role, BadgeVariant> = {
  ADMIN: "default",
  MENTOR: "success",
  INTERN: "primary",
};

export function DashboardHeader({
  userName,
  userEmail,
  role,
  workspaceTitle,
}: {
  userName: string;
  userEmail: string;
  role: Role;
  workspaceTitle: string;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Logo href="/" />
          <span className="hidden h-5 w-px bg-border sm:inline-block" />
          <span className="hidden text-sm font-medium text-muted sm:inline-block">
            {workspaceTitle}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={roleBadgeVariant[role]}>{role}</Badge>
          <div className="hidden text-right md:block">
            <p className="text-sm font-medium leading-tight text-foreground">{userName}</p>
            <p className="text-xs text-muted-foreground">{userEmail}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
