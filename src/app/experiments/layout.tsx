"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WhatToNoticeLayer, WhatToNoticeToggle } from "@/components/what-to-notice";
import { getExperiment } from "@/lib/experiments";

export default function ExperimentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Layouts don't receive child segment params, so read the slug from the URL
  const slug = usePathname().split("/")[2] ?? "";
  const experiment = getExperiment(slug);
  const mainRef = useRef<HTMLElement>(null);
  const [noticeOn, setNoticeOn] = useState(false);

  useEffect(() => {
    setNoticeOn(false);
  }, [slug]);

  return (
    <div className="flex h-[calc(100dvh-var(--footer-h))] flex-col">
      <header className="flex shrink-0 items-center gap-x-4 gap-y-1 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm">
        <Link
          href="/"
          className="shrink-0 text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          ← All experiments
        </Link>
        {experiment && (
          <>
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
            <WhatToNoticeToggle on={noticeOn} onToggle={() => setNoticeOn((value) => !value)} />
          </>
        )}
      </header>
      <main ref={mainRef} className="relative min-h-0 flex-1 overflow-hidden">
        {children}
        {experiment && noticeOn ? <WhatToNoticeLayer slug={slug} rootRef={mainRef} /> : null}
      </main>
    </div>
  );
}
