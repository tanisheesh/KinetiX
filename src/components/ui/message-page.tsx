import type { ReactNode } from "react";

interface MessagePageProps {
  code: string;
  title: string;
  message: string;
  detail?: string;
  /** Buttons or links that let the visitor continue. */
  children: ReactNode;
}

/** Full-page message for missing pages and unexpected errors. */
export function MessagePage({ code, title, message, detail, children }: MessagePageProps) {
  return (
    <main
      id="main"
      className="flex-1 w-full max-w-2xl mx-auto px-4 py-16 flex flex-col justify-center"
    >
      <div className="panel-frame p-6 sm:p-10 space-y-4">
        <p className="font-mono text-xs text-danger font-bold uppercase tracking-wider">{code}</p>
        <h1 className="font-display font-black text-4xl sm:text-5xl uppercase text-ink">{title}</h1>
        <p className="text-sm text-muted leading-relaxed">{message}</p>
        {detail && <p className="font-mono text-xs text-muted">{detail}</p>}
        <div className="flex flex-wrap gap-3 pt-2">{children}</div>
      </div>
    </main>
  );
}
