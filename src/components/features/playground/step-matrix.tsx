import { Panel } from "@/components/ui/panel";
import { TWELVE_STEPS } from "@/lib/kinetix-data";

/** The twelve mission steps with the current one highlighted. */
export function StepMatrix({ stepNum }: { stepNum: number }) {
  return (
    <Panel
      title="12-STEP EXECUTION LOG"
      aside={<span>PHASE 1: SEARCH &amp; PICK [01–06] · PHASE 2: CARRY &amp; PLACE [07–12]</span>}
    >
      <ol className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {TWELVE_STEPS.map((s) => {
          const isCurrent = stepNum === s.step;
          let box = "bg-surface";
          const note = isCurrent ? "text-ink" : "text-muted";
          let code = "text-muted";
          if (isCurrent) {
            box = "bg-signal/15 border-l-2 border-l-signal";
            code = "text-signal font-bold";
          } else if (stepNum > s.step) {
            box = "bg-ok-tint";
            code = "text-ok";
          }
          return (
            <li
              key={s.step}
              aria-current={isCurrent ? "step" : undefined}
              className={`p-3 border-b border-r border-line font-mono text-xs min-w-0 ${box}`}
            >
              <div className="flex items-center justify-between text-[10px] mb-1">
                <span className={code}>STEP {String(s.step).padStart(2, "0")}</span>
                <span className={`text-[9px] ${note}`}>{s.state}</span>
              </div>
              <div className="text-[11px] font-bold text-ink truncate">{s.title}</div>
              <div className={`text-[10px] mt-1 line-clamp-2 font-sans ${note}`}>{s.desc}</div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
