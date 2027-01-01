interface KinetiXLogoProps {
  size?: number;
  className?: string;
}

/** Decorative brand mark; always pair it with visible text. */
export function KinetiXLogo({ size = 30, className = "" }: KinetiXLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="64" height="64" fill="#080808" />
      <rect x="3" y="3" width="58" height="58" stroke="#FFB300" strokeWidth="4" />
      <rect x="11" y="12" width="42" height="16" fill="#FFB300" />
      <circle cx="22" cy="20" r="4.5" fill="#080808" />
      <circle cx="42" cy="20" r="4.5" fill="#080808" />
      <path d="M16 36 H25 V49 H16 Z" fill="#F2EFE9" />
      <path d="M39 36 H48 V49 H39 Z" fill="#F2EFE9" />
      <circle cx="32" cy="42.5" r="5" fill="#00E676" />
    </svg>
  );
}
