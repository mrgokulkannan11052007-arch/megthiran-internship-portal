import { HERO_STATS } from "@/data/landing";

export function StatsStrip() {
  return (
    <section
      className="border-b border-border/70 bg-background"
      aria-label="Platform highlights"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-surface p-5 transition-shadow hover:shadow-sm"
            >
              <dt className="text-sm font-medium text-muted">{stat.label}</dt>
              <dd className="mt-1 font-display text-3xl font-bold tracking-tight text-brand-ink">
                {stat.value}
              </dd>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {stat.detail}
              </p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
