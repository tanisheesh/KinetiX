import type { ReactNode } from "react";

interface LegalPageProps {
  title: string;
  updated: string;
  children: ReactNode;
}

/** Readable text layout for the privacy and terms pages. */
export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <main id="main" className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
      <h1 className="font-display font-black text-4xl sm:text-5xl uppercase text-ink">{title}</h1>
      <p className="mt-2 font-mono text-xs text-muted">
        Last updated: <time dateTime={updated}>{updated}</time>
      </p>
      <div className="mt-8 space-y-8 text-sm leading-7 text-muted">{children}</div>
    </main>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="space-y-3 [&_a]:text-signal [&_a]:underline [&_a]:underline-offset-4">
      <h2 className="font-display font-bold text-xl uppercase text-ink">{heading}</h2>
      {children}
    </section>
  );
}
