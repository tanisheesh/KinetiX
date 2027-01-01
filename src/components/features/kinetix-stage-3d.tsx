"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { ArenaObstacle } from "@/lib/kinetix-data";
import { createRobotState } from "@/lib/sim/robot-state";
import type { Point, SimInputs, StageTelemetry } from "@/lib/sim/types";
import { createStageEngine } from "./stage/create-stage-engine";
import { EMPTY_OVERLAY, type StageOverlay } from "./stage/project-overlay";
import { StageOverlays } from "./stage/stage-overlays";

interface KinetiXStage3DProps extends SimInputs {
  /** Increment to send the rover back to the start dock. */
  resetId: number;
  setObstacles: Dispatch<SetStateAction<ArenaObstacle[]>>;
  setCylinderPos: (pos: Point) => void;
  selectedPart: string;
  setSelectedPart: (id: string) => void;
  onTelemetryUpdate: (telemetry: StageTelemetry) => void;
}

/** Interactive digital twin: owns the WebGL engine and its HTML overlay. */
export function KinetiXStage3D(props: KinetiXStage3DProps) {
  const { resetId, multiSortEnabled, weightDemoEnabled } = props;
  const { setObstacles, setCylinderPos, setSelectedPart, onTelemetryUpdate } = props;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const inputsRef = useRef<SimInputs>(props);
  const [initialRobot] = useState(() => createRobotState(props));
  const robotRef = useRef(initialRobot);
  const [overlay, setOverlay] = useState<StageOverlay>(EMPTY_OVERLAY);
  const [dragNotice, setDragNotice] = useState<string | null>(null);
  const [stageError, setStageError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useLayoutEffect(() => {
    inputsRef.current = props;
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: resetId is the reset trigger.
  useEffect(() => {
    robotRef.current = createRobotState({
      multiSortEnabled,
      weightDemoEnabled,
      cylinderPos: inputsRef.current.cylinderPos,
    });
  }, [resetId, multiSortEnabled, weightDemoEnabled]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt restarts a failed engine.
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    try {
      return createStageEngine({
        container,
        getInputs: () => inputsRef.current,
        getRobot: () => robotRef.current,
        updateObstacles: setObstacles,
        setCylinderPos,
        setSelectedPart,
        setDragNotice,
        onTelemetry: onTelemetryUpdate,
        onOverlay: setOverlay,
        onContextLost: () => setStageError("The browser dropped the WebGL context."),
      });
    } catch (error) {
      setStageError(error instanceof Error ? error.message : "WebGL could not start.");
    }
  }, [attempt, onTelemetryUpdate, setCylinderPos, setObstacles, setSelectedPart]);

  const retry = () => {
    setStageError(null);
    setAttempt((n) => n + 1);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0a0a0a] touch-none">
      <div
        ref={mountRef}
        role="img"
        aria-label="3D arena with the KinetiX rover. Live position, state and sensor values are listed in the telemetry panels."
        className="w-full h-full touch-none"
      />
      {stageError ? (
        <div
          role="alert"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0a0a0a] p-6 text-center font-mono text-xs text-[#f2efe9]"
        >
          <p className="font-bold text-[#ff2a2a]">3D STAGE OFFLINE</p>
          <p className="max-w-md text-[#a5a199]">
            {stageError} Turn on hardware acceleration or try another browser, then retry.
          </p>
          <button
            type="button"
            onClick={retry}
            className="border border-[#ffb300] bg-[#ffb300] px-4 py-2 font-bold text-[#080808]"
          >
            RETRY 3D STAGE
          </button>
        </div>
      ) : (
        <StageOverlays overlay={overlay} dragNotice={dragNotice} {...props} />
      )}
    </div>
  );
}
