import { createPayloads, MULTI_QUEUE, WEIGHT_DEMO_QUEUE } from "./payload-queues";
import type { Point, RobotState, SimInputs } from "./types";

const START_X = -6.4;

type ResetInputs = Pick<SimInputs, "multiSortEnabled" | "weightDemoEnabled" | "cylinderPos">;

type DriveCommand = "stop" | "brake" | "forward" | "reverse" | "spinRight" | "spinLeft";

/** L298N IN1..IN4 levels for each drive command. */
const DRIVE_PINS: Record<DriveCommand, readonly [number, number, number, number]> = {
  stop: [0, 0, 0, 0],
  brake: [1, 1, 1, 1],
  forward: [1, 0, 1, 0],
  reverse: [0, 1, 0, 1],
  spinRight: [1, 0, 0, 1],
  spinLeft: [0, 1, 1, 0],
};

export function setDrive(rp: RobotState, command: DriveCommand, pwm = 0): void {
  [rp.in1, rp.in2, rp.in3, rp.in4] = DRIVE_PINS[command];
  rp.leftPwm = pwm;
  rp.rightPwm = pwm;
}

/** Returns the boot state: parked at the start dock, facing the first payload. */
export function createRobotState(inputs: ResetInputs): RobotState {
  const multiPayloads = createPayloads(inputs.weightDemoEnabled ? WEIGHT_DEMO_QUEUE : MULTI_QUEUE);
  const isQueueMode = inputs.multiSortEnabled || inputs.weightDemoEnabled;
  const firstPick: Point = isQueueMode
    ? { x: multiPayloads[0].curX, z: multiPayloads[0].curZ }
    : inputs.cylinderPos;
  return {
    x: START_X,
    z: 0,
    heading: Math.atan2(firstPick.z, firstPick.x - START_X),
    state: "SEARCH",
    subStageText: "BOOT COMPLETE // DRIVING TO PICK ZONE (HC-SR04 ACTIVE)",
    stepNum: 2,
    activeCodeLine: 3,
    gripAngle: 90,
    targetGripAngle: 90,
    hasCylinder: false,
    leftPwm: 0,
    rightPwm: 0,
    in1: 0,
    in2: 0,
    in3: 0,
    in4: 0,
    distanceCm: 48,
    echoUs: 2784,
    avoidState: "NONE",
    avoidTimer: 0,
    brakeReflexCooldown: 0,
    plannedPath: [],
    pathIdx: 0,
    lastPlanSig: "",
    pathBlocked: false,
    stateTimer: 0,
    overloadStraining: false,
    overloadSoundPlayed: false,
    singleRejected: false,
    singleDelivered: false,
    wheelRotL: 0,
    wheelRotR: 0,
    trailPoints: [{ x: START_X, z: 0 }],
    lastTrailTime: 0,
    multiIdx: 0,
    multiPayloads,
    ghostX: START_X,
    ghostZ: -0.45,
    ghostCrashed: false,
    ghostStatus: "FIXED-PATH OPEN LOOP",
  };
}
