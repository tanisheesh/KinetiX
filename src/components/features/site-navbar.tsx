"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KinetiXLogo } from "@/components/ui/kinetix-logo";
import { REPO_URL, SITE_PAGES } from "@/lib/site";

const ACTION_CLASS = "brutal-btn !py-1.5 !px-3 sm:!py-2 sm:!px-4 !text-[10px] sm:!text-xs";

export function SiteNavbar() {
  const pathname = usePathname();
  const isPlayground = pathname === "/playground";

  return (
    <header className="sticky top-0 z-50 w-full bg-canvas/95 backdrop-blur-sm border-b border-line">
      <div className="max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <KinetiXLogo />
          <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-ink">
            KINETIX
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center h-full">
          {SITE_PAGES.map(({ href, code, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`h-14 px-3 lg:px-5 flex items-center gap-2 font-mono text-[11px] lg:text-xs tracking-wider border-l border-line last:border-r transition-colors whitespace-nowrap ${
                  active
                    ? "bg-surface-hi text-signal border-b-2 border-b-signal"
                    : "text-muted hover:text-ink hover:bg-surface"
                }`}
              >
                <span className="hidden lg:inline text-[10px]">[{code}]</span>
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] sm:text-xs text-muted hover:text-ink px-2.5 sm:px-3 py-1.5 border border-line hover:border-muted transition-colors"
          >
            GITHUB ↗
          </a>
          <Link
            href={isPlayground ? "/hardware" : "/playground"}
            className={`md:hidden xl:inline-flex ${ACTION_CLASS} ${
              isPlayground ? "!border-ok !text-ok" : "brutal-btn-primary"
            }`}
          >
            {isPlayground ? "PINOUT →" : "3D STAGE →"}
          </Link>
        </div>
      </div>

      <nav
        aria-label="Main, compact"
        className="grid grid-cols-4 md:hidden border-t border-line bg-well"
      >
        {SITE_PAGES.map(({ href, shortLabel }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`py-2.5 px-1 text-center font-mono text-[10px] tracking-wider border-r border-line last:border-r-0 ${
                active
                  ? "text-signal bg-surface-hi font-bold border-b-2 border-b-signal"
                  : "text-muted"
              }`}
            >
              {shortLabel}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
