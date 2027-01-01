import { Pause, Play, RotateCcw, Scale } from "lucide-react";
import { ToggleButton } from "@/components/ui/toggle-button";
import type { Playground } from "@/hooks/use-playground";
import { PRESET_SCENARIOS } from "@/lib/scenarios";

interface MissionStripProps {
  playground: Playground;
  isDone: boolean;
}

/** Run controls, speed, preset scenarios and the queue demos. */
export function MissionStrip({ playground, isDone }: MissionStripProps) {
  const { state, patch, restart, reset, selectScenario } = playground;
  const isQueueMode = state.multiSortEnabled || state.weightDemoEnabled;
  const showPause = state.isRunning && !isDone;
  const RunIcon = showPause ? Pause : Play;
  const runLabel = isDone ? "REPLAY" : state.isRunning ? "PAUSE" : "RUN";

  return (
    <div className="px-3.5 py-2.5 border-b border-line bg-raised flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => (isDone ? reset() : patch({ isRunning: !state.isRunning }))}
          className={`inline-flex items-center gap-1.5 px-3 py-1 font-bold text-[11px] text-canvas cursor-pointer ${
            showPause ? "bg-signal" : "bg-ok"
          }`}
        >
          <RunIcon size={12} aria-hidden="true" />
          {runLabel}
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-line-hi bg-well text-ink hover:border-signal text-[11px] cursor-pointer"
        >
          <RotateCcw size={12} aria-hidden="true" />
          RESET
        </button>
        {[0.5, 1, 2].map((speed) => (
          <ToggleButton
            key={speed}
            active={state.simSpeed === speed}
            onClick={() => patch({ simSpeed: speed })}
          >
            {speed}x
          </ToggleButton>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {PRESET_SCENARIOS.map((scenario) => (
          <ToggleButton
            key={scenario.id}
            active={state.scenarioId === scenario.id && !isQueueMode}
            tone="ok"
            title={scenario.name}
            onClick={() => selectScenario(scenario.id)}
          >
            {scenario.code}
          </ToggleButton>
        ))}
        <ToggleButton
          active={state.weightDemoEnabled}
          title="A 20 kg cylinder the rover must refuse, then a valid 10 kg one"
          onClick={() =>
            restart({ weightDemoEnabled: !state.weightDemoEnabled, multiSortEnabled: false })
          }
        >
          <Scale size={12} aria-hidden="true" />
          20KG VS 10KG DEMO
        </ToggleButton>
        <ToggleButton
          active={state.multiSortEnabled}
          onClick={() =>
            restart({ multiSortEnabled: !state.multiSortEnabled, weightDemoEnabled: false })
          }
        >
          3-OBJECT SORT
        </ToggleButton>
        <ToggleButton
          active={state.ghostRaceEnabled}
          tone="danger"
          title="Race a rover that has no sonar"
          onClick={() => restart({ ghostRaceEnabled: !state.ghostRaceEnabled })}
        >
          A/B GHOST RACE
        </ToggleButton>
      </div>
    </div>
  );
}
