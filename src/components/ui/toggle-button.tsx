import type { ReactNode } from "react";

type Tone = "signal" | "ok" | "danger" | "cyan";

const ACTIVE: Record<Tone, string> = {
  signal: "bg-signal border-signal",
  ok: "bg-ok border-ok",
  danger: "bg-danger border-danger",
  cyan: "bg-cyan border-cyan",
};

interface ToggleButtonProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  tone?: Tone;
  title?: string;
  className?: string;
}

/** Small control that shows and announces an on/off state. */
export function ToggleButton({
  active,
  onClick,
  children,
  tone = "signal",
  title,
  className = "",
}: ToggleButtonProps) {
  const state = active
    ? `${ACTIVE[tone]} text-canvas font-bold`
    : "bg-raised border-line-hi text-muted hover:text-ink";
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      title={title}
      className={`inline-flex items-center gap-1.5 px-2 py-1 border font-mono text-[10px] transition-colors cursor-pointer ${state} ${className}`}
    >
      {children}
    </button>
  );
}
