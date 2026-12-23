import { SectionHeading } from "@/components/ui/section-heading";
import { PROCESS_STEPS } from "@/data/landing";

export function ProcessSteps() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-border/70 bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Workflow"
          title="From sign-up to reviewed portfolio in four steps"
          description="A transparent pipeline keeps interns unblocked, mentors focused, and administrators informed at every milestone."
        />

        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item, index) => (
            <li
              key={item.step}
              className="relative flex flex-col rounded-2xl border border-border bg-background p-6 transition-shadow hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white shadow-xs">
                  {item.step}
                </span>
                {index < PROCESS_STEPS.length - 1 ? (
                  <span
                    className="hidden h-px flex-1 bg-border lg:ml-4 lg:block"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
