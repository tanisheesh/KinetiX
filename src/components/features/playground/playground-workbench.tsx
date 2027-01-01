"use client";

import dynamic from "next/dynamic";
import { Panel } from "@/components/ui/panel";
import { usePlayground } from "@/hooks/use-playground";
import { useTelemetry } from "@/hooks/use-telemetry";
import { useTeleopKeys } from "@/hooks/use-teleop-keys";
import { ArenaControls } from "./arena-controls";
import { BlackboxPanel } from "./blackbox-panel";
import { FirmwarePanel } from "./firmware-panel";
import { HBridgePanel } from "./h-bridge-panel";
import { MissionPipeline } from "./mission-pipeline";
import { MissionStrip } from "./mission-strip";
import { PartInspector } from "./part-inspector";
import { SonarScope } from "./sonar-scope";
import { StepMatrix } from "./step-matrix";
import { TeleopPad } from "./teleop-pad";
import { ViewControls } from "./view-controls";

const loadStage = async () => {
  const { KinetiXStage3D } = await import("@/components/features/kinetix-stage-3d");
  return KinetiXStage3D;
};

const KinetiXStage3D = dynamic(loadStage, {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="w-full h-full bg-canvas flex items-center justify-center font-mono text-xs text-signal"
    >
      LOADING 3D STAGE...
    </div>
  ),
});

/** The full simulator: 3D stage, controls and live instrument panels. */
export function PlaygroundWorkbench() {
  const playground = usePlayground();
  const { state } = playground;
  const { telemetry, samples, record } = useTelemetry();
  const teleop = useTeleopKeys(state.mode === "manual");

  return (
    <div className="space-y-5">
      <MissionPipeline telemetry={telemetry} state={state} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Panel
          title="3D DIGITAL TWIN STAGE // RM-01 ROVER"
          aside={<ViewControls playground={playground} />}
          className="lg:col-span-8 flex flex-col"
        >
          <MissionStrip playground={playground} isDone={telemetry.state === "DONE"} />
          <div className="w-full h-[320px] sm:h-[460px] lg:h-[540px] relative">
            <KinetiXStage3D
              {...state}
              manualKeys={teleop.keys}
              updateObstacles={playground.updateObstacles}
              setCylinderPos={playground.setCylinderPos}
              setSelectedPart={playground.setSelectedPart}
              onTelemetryUpdate={record}
            />
          </div>
          {state.mode === "manual" && <TeleopPad teleop={teleop} closedDeg={state.gripClosedDeg} />}
          <ArenaControls playground={playground} />
        </Panel>

        <div className="lg:col-span-4 space-y-4 min-w-0">
          {state.cameraMode === "xray" ? (
            <PartInspector playground={playground} />
          ) : (
            <>
              <SonarScope
                distanceCm={telemetry.distanceCm}
                echoUs={telemetry.echoUs}
                thresholdCm={state.obstacleThresholdCm}
              />
              <HBridgePanel telemetry={telemetry} />
              <FirmwarePanel telemetry={telemetry} onFlash={playground.flash} />
            </>
          )}
        </div>
      </div>

      <BlackboxPanel samples={samples} thresholdCm={state.obstacleThresholdCm} />
      <StepMatrix stepNum={telemetry.stepNum} />
    </div>
  );
}
