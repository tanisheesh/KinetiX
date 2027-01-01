import type { ReactNode } from "react";

interface ScrollRegionProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** Scrollable block that keyboard users can focus and move with the arrow keys. */
export function ScrollRegion({ label, children, className = "" }: ScrollRegionProps) {
  return (
    <section
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area needs focus for the arrow keys.
      tabIndex={0}
      className={`overflow-x-auto custom-scrollbar ${className}`}
    >
      {children}
    </section>
  );
}
