import { MATHEMATICAL_LAWS } from "@/lib/control-theory";

export function ControlLaws() {
  return (
    <section className="panel-frame">
      <div className="panel-header">
        <h2>GOVERNING MECHATRONIC &amp; CONTROL EQUATIONS</h2>
        <span>DETERMINISTIC REAL-TIME LOOP</span>
      </div>

      <div className="divide-y divide-line">
        {MATHEMATICAL_LAWS.map((item) => (
          <div
            key={item.code}
            className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0"
          >
            <div className="space-y-1.5 max-w-2xl min-w-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-mono">
                <span className="px-2 py-0.5 bg-signal text-canvas text-[11px] sm:text-xs font-bold shrink-0">
                  {item.code}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-ink">{item.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">{item.desc}</p>
            </div>
            <div className="p-3 sm:p-3.5 bg-canvas border border-line font-mono text-[11px] sm:text-xs text-ok break-words">
              {item.formula}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
