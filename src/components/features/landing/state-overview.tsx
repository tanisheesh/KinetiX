import { FSM_STAGES } from "@/lib/kinetix-data";

export function StateOverview() {
  return (
    <section className="border-x border-b border-line bg-surface">
      <div className="panel-header">
        <h2>AUTONOMOUS CONTROL LOOP {"//"} 5-STATE DETERMINISTIC FINITE AUTOMATON</h2>
        <span className="text-signal">SENSE → THINK → POWER STAGE → ACT</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-line">
        {FSM_STAGES.map((st, idx) => (
          <div
            key={st.id}
            className={`p-4 sm:p-5 border-b border-r border-line flex flex-col justify-between space-y-3 ${
              idx === 4 ? "sm:col-span-2 lg:col-span-1" : ""
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="px-2 py-0.5 bg-signal text-canvas font-bold">{st.code}</span>
                <span className="text-ok">{st.condition}</span>
              </div>
              <h3 className="font-display font-black text-xl uppercase text-ink">
                {st.id} {"//"} {st.label}
              </h3>
              <p className="text-xs text-muted leading-relaxed">{st.action}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
