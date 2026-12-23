"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/shared/empty-state";
import { DOMAIN_CATEGORIES, LANDING_DOMAINS } from "@/data/landing";
import { cn } from "@/lib/utils";

export function DomainsPreview() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filteredDomains = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return LANDING_DOMAINS.filter((domain) => {
      const matchesCategory =
        selectedCategory === "All" || domain.category === selectedCategory;
      const matchesQuery =
        !normalized ||
        domain.name.toLowerCase().includes(normalized) ||
        domain.description.toLowerCase().includes(normalized) ||
        domain.skills.some((skill) =>
          skill.toLowerCase().includes(normalized)
        );
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setQuery("");
  };

  return (
    <section
      id="domains"
      className="scroll-mt-20 border-b border-border/70 bg-background py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Internship Tracks"
          title="Choose a domain aligned with your goals"
          description="Each track includes curated weekly milestones, a dedicated mentor, and structured submission reviews."
        />

        {/* Filter & Search Bar */}
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter domains by category"
          >
            {DOMAIN_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                    active
                      ? "bg-brand text-white shadow-xs"
                      : "bg-surface-muted text-muted hover:bg-slate-200/80 hover:text-foreground"
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search domains or skills..."
              aria-label="Search internship domains or skills"
              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
        </div>

        {/* Cards or Empty State */}
        {filteredDomains.length === 0 ? (
          <EmptyState
            className="mt-10"
            title="No matching domains found"
            description="Try a different keyword or switch back to all categories to view available internship tracks."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDomains.map((domain) => (
              <Card
                key={domain.id}
                className="flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
              >
                <div
                  className={cn("h-1.5 w-full bg-gradient-to-r", domain.accent)}
                  aria-hidden="true"
                />
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{domain.category}</Badge>
                    <Badge
                      variant={domain.level === "Beginner" ? "success" : "primary"}
                    >
                      {domain.level}
                    </Badge>
                  </div>
                  <CardTitle className="mt-3">{domain.name}</CardTitle>
                  <CardDescription>{domain.description}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {domain.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {domain.durationWeeks} weeks
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {domain.seatsOpen} of {domain.seatsTotal} seats open
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="justify-between bg-background/60">
                  <span className="text-xs font-medium text-emerald-700">
                    Accepting applications
                  </span>
                  <Link
                    href="/register"
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Apply
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
