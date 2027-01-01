import type { ArenaObstacle } from "@/lib/kinetix-data";
import { createRobotState } from "@/lib/sim/robot-state";
import { resolveMission, stepRobot } from "@/lib/sim/step-robot";
import type { RobotState, SimInputs } from "@/lib/sim/types";

export function makeObstacle(overrides: Partial<ArenaObstacle> = {}): ArenaObstacle {
  return {
    id: "obs",
    x: 0,
    z: 0,
    w: 1,
    d: 1,
    h: 1,
    type: "crate",
    label: "OBS",
    angle: 0,
    ...overrides,
  };
}

export function makeInputs(overrides: Partial<SimInputs> = {}): SimInputs {
  return {
    isRunning: true,
    simSpeed: 1,
    mode: "auto",
    obstacleThresholdCm: 20,
    pickDistCm: 5,
    gripClosedDeg: 30,
    motorPwm: 170,
    maxLoadKg: 15,
    singlePayloadWeightKg: 10,
    weightDemoEnabled: false,
    obstacles: [],
    cylinderPos: { x: -3.2, z: 0 },
    targetPos: { x: 5.2, z: 0 },
    cameraMode: "orbit",
    yoloEnabled: false,
    slamEnabled: false,
    pipEnabled: false,
    ghostRaceEnabled: false,
    multiSortEnabled: false,
    wallDrawMode: false,
    wiringFaults: { noCommonGnd: false, swapLeftPolarity: false, lowBatteryBrownout: false },
    manualKeys: { w: false, a: false, s: false, d: false, gripClosed: false },
    ...overrides,
  };
}

/** Runs the simulation without Three.js. The sonar reports a clear corridor. */
export function runSim(
  inputs: SimInputs,
  seconds: number,
  onFrame: (rp: RobotState, cur: SimInputs) => void = () => undefined
) {
  let cur = inputs;
  let overloads = 0;
  const rp = createRobotState(inputs);
  const states = new Set([rp.state]);
  const dt = 0.025;
  for (let frame = 0; frame < seconds / dt; frame++) {
    const { pickPos } = resolveMission(rp, cur);
    rp.distanceCm = Math.hypot(pickPos.x - rp.x, pickPos.z - rp.z) * 15;
    stepRobot(rp, cur, {
      dt,
      now: frame * dt * 1000,
      obsCm: 120,
      setCylinderPos: (cylinderPos) => {
        cur = { ...cur, cylinderPos };
      },
      onOverload: () => {
        overloads += 1;
      },
    });
    states.add(rp.state);
    onFrame(rp, cur);
  }
  return { rp, cur, overloads, states: [...states] };
}
