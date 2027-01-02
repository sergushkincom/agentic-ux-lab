"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  experimentHref,
  getAdjacentExperiments,
  getExperiment,
  type Experiment,
} from "@/lib/experiments";

const headerLink =
  "shrink-0 text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]";

export default function ExperimentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Layouts don't receive child segment params, so read the slug from the URL
  const slug = usePathname().split("/")[2] ?? "";
  const experiment = getExperiment(slug);
  const { previous, next } = getAdjacentExperiments(slug);

  return (
    <div className="flex h-[calc(100dvh-var(--footer-h))] flex-col">
      <header className="flex shrink-0 flex-col gap-y-1 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4">
        <div className="flex shrink-0 items-baseline gap-x-4">
          <Link href="/" className={headerLink}>
            ← All experiments
          </Link>
          {experiment && (previous || next) ? (
            <nav aria-label="Adjacent experiments" className="flex shrink-0 items-baseline gap-x-3">
              {previous ? <AdjacentLink experiment={previous} label="← Previous" /> : null}
              {next ? <AdjacentLink experiment={next} label="Next →" /> : null}
            </nav>
          ) : null}
        </div>
        {experiment && (
          <div className="flex min-w-0 items-baseline gap-x-4">
            <h1 className="shrink-0 font-medium">
              {experiment.number ? (
                <>
                  <span className="font-mono tabular-nums text-[var(--fg-muted)]">
                    {experiment.number}
                  </span>
                  {" · "}
                </>
              ) : null}
              {experiment.title}
            </h1>
            <span className="min-w-0 truncate text-[var(--fg-muted)]">{experiment.question}</span>
          </div>
        )}
      </header>
      <main className="relative min-h-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}

function AdjacentLink({ experiment, label }: { experiment: Experiment; label: string }) {
  const direction = label.startsWith("←") ? "Previous" : "Next";
  return (
    <Link
      href={experimentHref(experiment)}
      className={headerLink}
      aria-label={`${direction}: ${experiment.title}`}
    >
      {label}
    </Link>
  );
}
