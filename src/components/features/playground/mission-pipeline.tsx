import { Panel } from "@/components/ui/panel";
import type { PlaygroundState } from "@/hooks/use-playground";
import { FSM_STAGES, TWELVE_STEPS } from "@/lib/kinetix-data";
import type { StageTelemetry } from "@/lib/sim/types";

interface MissionPipelineProps {
  telemetry: StageTelemetry;
  state: PlaygroundState;
}

/** Five-state progress bar with the current step and its status line. */
export function MissionPipeline({ telemetry, state }: MissionPipelineProps) {
  const step = TWELVE_STEPS.find((s) => s.step === telemetry.stepNum) ?? TWELVE_STEPS[0];
  const stepCode = String(step.step).padStart(2, "0");
  const activeIdx = FSM_STAGES.findIndex((s) => s.id === telemetry.state);
  const isOverweight = telemetry.activePayloadWeightKg > telemetry.maxLoadKg;
  const hasFault = Object.values(state.wiringFaults).some(Boolean);

  return (
    <Panel
      title="MISSION PIPELINE // 5-STATE FINITE AUTOMATON"
      aside={
        <div className="flex flex-wrap items-center gap-3 tabular-nums unit-case">
          <span
            className={`px-2 py-0.5 border font-bold ${
              isOverweight ? "border-danger text-danger" : "border-signal text-signal"
            }`}
          >
            LOAD: {telemetry.activePayloadWeightKg.toFixed(0)}kg / MAX{" "}
            {telemetry.maxLoadKg.toFixed(0)}kg {isOverweight ? "[OVERWEIGHT]" : "[OK]"}
          </span>
          {telemetry.totalPayloads > 1 && (
            <span className="text-signal font-bold">
              DELIVERED: {telemetry.sortedCount}/{telemetry.totalPayloads}
            </span>
          )}
          <span className="text-ok font-bold">
            STEP {stepCode}/12 · PHASE {step.phase}
          </span>
        </div>
      }
    >
      <ol className="grid grid-cols-2 sm:grid-cols-5 border-b border-line">
        {FSM_STAGES.map((stage, idx) => {
          const active = idx === activeIdx;
          let tone = "bg-surface text-muted";
          if (active) tone = "bg-signal text-canvas";
          else if (idx < activeIdx) tone = "bg-ok-tint text-ok";
          return (
            <li
              key={stage.id}
              aria-current={active ? "step" : undefined}
              className={`p-2.5 sm:p-3.5 border-b sm:border-b-0 border-r border-line last:border-r-0 last:col-span-2 sm:last:col-span-1 transition-colors ${tone}`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="font-bold">[{stage.code}]</span>
                <span>{stage.condition}</span>
              </div>
              <div className="font-display font-black text-base sm:text-lg uppercase mt-0.5 tracking-tight">
                {stage.id}
              </div>
              <div className="font-mono text-[10px] truncate">{stage.label}</div>
            </li>
          );
        })}
      </ol>

      <div className="px-3.5 sm:px-4 py-2.5 bg-canvas flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
          <span
            className={`px-2 py-0.5 text-[10px] font-bold self-start sm:self-auto shrink-0 text-canvas ${
              hasFault ? "bg-danger" : "bg-signal"
            }`}
          >
            {hasFault ? "WIRING FAULT ACTIVE" : `STEP ${stepCode} // ${step.title}`}
          </span>
          <span className="text-ink text-[11px] sm:text-xs break-words sm:truncate">
            {telemetry.subStageText}
          </span>
        </div>
        <span className="text-[11px] text-ok shrink-0 tabular-nums">
          {telemetry.motorCurrentMa} mA · {telemetry.batteryVoltage} V
        </span>
      </div>
    </Panel>
  );
}
