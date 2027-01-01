import type { ReactNode } from "react";

interface PanelProps {
  title: ReactNode;
  /** Right side of the header: a status, a link or buttons. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Bordered section with the standard header bar. */
export function Panel({ title, aside, children, className = "" }: PanelProps) {
  return (
    <section className={`panel-frame ${className}`}>
      <div className="panel-header">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
