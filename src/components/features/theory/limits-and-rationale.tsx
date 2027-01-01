import Link from "next/link";
import { DESIGN_RATIONALE_QA, LIMITATIONS_VS_FUTURE } from "@/lib/control-theory";

export function SensorLimits() {
  return (
    <section className="panel-frame">
      <div className="panel-header">
        <h2>PHYSICAL SENSOR CONSTRAINTS VS. V2 ARCHITECTURAL UPGRADES</h2>
        <Link href="/playground" className="text-signal hover:underline">
          SIMULATE UPGRADES IN 3D STAGE →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-line">
        {LIMITATIONS_VS_FUTURE.map((item) => (
          <div key={item.id} className="p-5 space-y-3 border-b border-line">
            <div className="space-y-1">
              <div className="font-mono text-[10px] text-danger font-bold uppercase">
                [{item.id}] CURRENT HARDWARE CONSTRAINT
              </div>
              <h3 className="font-display font-black text-xl uppercase text-ink">
                {item.limitation}
              </h3>
              <p className="text-xs text-muted leading-relaxed">{item.cause}</p>
            </div>

            <div className="border border-ok/40 bg-ok/10 p-3 space-y-1">
              <div className="font-mono text-[10px] text-ok font-bold uppercase">
                → V2 ARCHITECTURAL SOLUTION: {item.upgrade}
              </div>
              <p className="text-xs text-ink leading-relaxed">{item.solution}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DesignRationale() {
  return (
    <section className="panel-frame">
      <div className="panel-header">
        <h2>ARCHITECTURAL &amp; MECHATRONIC DESIGN RATIONALE</h2>
        <span>6 CORE ENGINEERING TRADEOFFS</span>
      </div>

      <div className="divide-y divide-line">
        {DESIGN_RATIONALE_QA.map((q) => (
          <div key={q.code} className="p-5 sm:p-6 space-y-2 bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-signal font-bold">
                [{q.code}] {"//"} {q.domain}
              </span>
            </div>
            <h3 className="font-display font-black text-xl sm:text-2xl uppercase text-ink">
              {q.question}
            </h3>
            <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-4xl">{q.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
