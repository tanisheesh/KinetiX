import { TWELVE_STEPS } from "@/lib/kinetix-data";

export function StepOverview() {
  return (
    <section className="border-x border-b border-line bg-canvas">
      <div className="panel-header">
        <h2>MISSION EXECUTION PIPELINE {"//"} 12-STEP AUTONOMOUS CYCLE</h2>
        <span>PHASE 1: SEARCH &amp; PICK [01–06] · PHASE 2: CARRY &amp; PLACE [07–12]</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 border-t border-line">
        {TWELVE_STEPS.map((s) => (
          <div
            key={s.step}
            className="p-4 sm:p-5 border-b border-r border-line bg-surface hover:bg-surface-hi transition flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-signal font-bold">
                  STEP {String(s.step).padStart(2, "0")} {"//"} PHASE {s.phase}
                </span>
                <span className="px-1.5 py-0.5 border border-line-hi text-ink">{s.state}</span>
              </div>
              <h3 className="font-mono text-xs sm:text-sm font-bold text-ink">{s.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
            </div>
            <div className="pt-2 border-t border-line font-mono text-[10px] text-ok">
              HW: {s.hw}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
