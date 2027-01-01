"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { KinetiXLogo } from "@/components/ui/kinetix-logo";
import { type HealthState, useHealth } from "@/hooks/use-health";
import { AUTHOR_URL, COFFEE_URL, REPO_URL, SITE_PAGES, SPONSOR_URL } from "@/lib/site";

const HEALTH_ENDPOINT = "/api/health";

const STATUS: Record<HealthState, { dot: string; label: string }> = {
  checking: { dot: "bg-muted", label: "Checking status..." },
  ok: { dot: "bg-ok", label: "All Systems Functional" },
  degraded: { dot: "bg-signal", label: "System Degraded" },
};

const LINK = "hover:text-signal transition-colors";
const EXTERNAL = { target: "_blank", rel: "noopener noreferrer", className: LINK };

/** `buildYear` keeps the first render stable; the browser then shows the current year. */
export function SiteFooter({ buildYear }: { buildYear: number }) {
  const [year, setYear] = useState(buildYear);
  const { dot, label } = STATUS[useHealth(HEALTH_ENDPOINT)];

  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <footer className="mt-auto pt-12 sm:pt-20 font-mono text-[11px] text-muted">
      <div className="border-t border-line bg-canvas">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <KinetiXLogo size={28} />
              <span className="text-ink font-bold tracking-wider">
                KINETIX {"//"} SONAR-GUIDED PICK AND PLACE
              </span>
            </div>
            <nav aria-label="Footer pages" className="flex flex-wrap gap-x-5 gap-y-2 uppercase">
              {SITE_PAGES.map(({ href, code, shortLabel }) => (
                <Link key={href} href={href} className={LINK}>
                  [{code}] {shortLabel}
                </Link>
              ))}
              <a href={REPO_URL} {...EXTERNAL}>
                GitHub ↗
              </a>
            </nav>
          </div>

          <div className="pt-4 border-t border-line flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <p>
              © {year} |{" "}
              <a
                href={AUTHOR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-signal underline underline-offset-2"
              >
                Tanish Poddar
              </a>{" "}
              — crafted with{" "}
              <span aria-hidden="true" className="text-danger">
                ❤
              </span>
              <span className="sr-only">love</span>
            </p>
            <nav
              aria-label="Status, legal and support"
              className="flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              <a
                href={HEALTH_ENDPOINT}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 ${LINK}`}
              >
                <span aria-hidden="true" className={`w-2 h-2 ${dot}`} />
                <span aria-live="polite">{label}</span>
              </a>
              <a href="/api-docs" className={LINK}>
                API Docs
              </a>
              <Link href="/privacy" className={LINK}>
                Privacy
              </Link>
              <Link href="/terms" className={LINK}>
                Terms
              </Link>
              <a href={SPONSOR_URL} {...EXTERNAL}>
                <span aria-hidden="true" className="text-danger">
                  ♥
                </span>{" "}
                Sponsor
              </a>
              <a href={COFFEE_URL} {...EXTERNAL}>
                Buy Me a Coffee
              </a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
