import { CheckCircle2, GraduationCap, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { ROLE_FEATURES, type RoleFeature } from "@/data/landing";
import { cn } from "@/lib/utils";

const roleIcons: Record<RoleFeature["id"], typeof GraduationCap> = {
  intern: GraduationCap,
  mentor: UserCheck,
  admin: ShieldCheck,
};

export function RoleShowcase() {
  return (
    <section
      id="roles"
      className="scroll-mt-20 border-b border-border/70 bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Role-Based Portals"
          title="Tailored dashboards with strict server security"
          description="Every user lands in a focused workspace built for their responsibilities—protected by server-side authorization."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {ROLE_FEATURES.map((role) => {
            const Icon = roleIcons[role.id];
            return (
              <Card
                key={role.id}
                className="flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-xl border",
                        role.accentBg,
                        role.accentText
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <Badge variant="outline">{role.badge}</Badge>
                  </div>
                  <CardTitle className="mt-4">{role.title}</CardTitle>
                  <CardDescription>{role.subtitle}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {role.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-foreground"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
