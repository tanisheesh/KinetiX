import { ToggleButton } from "@/components/ui/toggle-button";
import type { Playground } from "@/hooks/use-playground";

const OBSTACLE_BUTTONS = [
  { type: "crate", label: "+ CRATE", tone: "text-ink" },
  { type: "angled", label: "+ 45° WALL", tone: "text-signal" },
  { type: "foam", label: "+ FOAM", tone: "text-foam" },
] as const;

const FAULT_BUTTONS = [
  { key: "noCommonGnd", label: "DROP COMMON GND" },
  { key: "swapLeftPolarity", label: "SWAP IN1↔IN2" },
  { key: "lowBatteryBrownout", label: "4.8V BROWNOUT" },
] as const;

/** Obstacles, payload weight, extra sensors, teleop and wiring faults. */
export function ArenaControls({ playground }: { playground: Playground }) {
  const { state, patch, restart, addObstacle, toggleFault } = playground;
  const isQueueMode = state.multiSortEnabled || state.weightDemoEnabled;

  return (
    <div className="p-3 border-t border-line bg-well space-y-2 font-mono text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted text-[10px] mr-1">ARENA:</span>
          {OBSTACLE_BUTTONS.map(({ type, label, tone }) => (
            <button
              key={type}
              type="button"
              onClick={() => addObstacle(type)}
              className={`px-2 py-1 border border-line-hi bg-surface-hi hover:border-signal text-[10px] cursor-pointer ${tone}`}
            >
              {label}
            </button>
          ))}
          <ToggleButton
            active={state.wallDrawMode}
            tone="cyan"
            onClick={() => patch({ wallDrawMode: !state.wallDrawMode })}
          >
            {state.wallDrawMode ? "CLICK FLOOR: ON" : "DRAW MAZE WALL"}
          </ToggleButton>
          <button
            type="button"
            onClick={() => patch({ obstacles: [] })}
            className="px-2 py-1 border border-line-hi text-muted hover:text-danger text-[10px] cursor-pointer"
          >
            CLEAR
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted text-[10px] mr-0.5">PAYLOAD:</span>
          {[10, 20].map((weight) => {
            const isOver = weight > state.maxLoadKg;
            return (
              <ToggleButton
                key={weight}
                active={!isQueueMode && state.singlePayloadWeightKg === weight}
                tone={isOver ? "danger" : "ok"}
                onClick={() =>
                  restart({
                    weightDemoEnabled: false,
                    multiSortEnabled: false,
                    singlePayloadWeightKg: weight,
                  })
                }
              >
                {weight}KG {isOver ? "(OVER)" : "(OK)"}
              </ToggleButton>
            );
          })}
          <ToggleButton
            active={state.yoloEnabled}
            tone="ok"
            title="Simulated vision overlay; also fixes sonar echo loss"
            onClick={() => patch({ yoloEnabled: !state.yoloEnabled })}
          >
            YOLO HUD: {state.yoloEnabled ? "ON" : "OFF"}
          </ToggleButton>
          <ToggleButton
            active={state.slamEnabled}
            tone="cyan"
            title="Simulated lidar ring; also fixes sonar echo loss"
            onClick={() => patch({ slamEnabled: !state.slamEnabled })}
          >
            360° SLAM: {state.slamEnabled ? "ON" : "OFF"}
          </ToggleButton>
          <ToggleButton
            active={state.mode === "manual"}
            onClick={() => patch({ mode: state.mode === "manual" ? "auto" : "manual" })}
          >
            WASD: {state.mode === "manual" ? "ON" : "OFF"}
          </ToggleButton>
        </div>
      </div>

      <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <span className="text-danger font-bold">WIRING FAULT INJECTOR:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {FAULT_BUTTONS.map(({ key, label }) => (
            <ToggleButton
              key={key}
              active={state.wiringFaults[key]}
              tone="danger"
              onClick={() => toggleFault(key)}
            >
              {label}
            </ToggleButton>
          ))}
        </div>
      </div>
    </div>
  );
}
