import type { ArenaObstacle, RobotFsmState } from "@/lib/kinetix-data";

export interface Point {
  x: number;
  z: number;
}

export type CameraMode = "orbit" | "chase" | "pov" | "top" | "xray";

export type AvoidState = "NONE" | "BRAKE" | "REVERSE_CLEAR" | "SPIN_90";

export interface WiringFaultConfig {
  noCommonGnd: boolean;
  swapLeftPolarity: boolean;
  lowBatteryBrownout: boolean;
}

export interface ManualKeys {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  gripClosed: boolean;
}

/** Everything the simulation reads from the UI on each frame. */
export interface SimInputs {
  isRunning: boolean;
  simSpeed: number;
  mode: "auto" | "manual";
  obstacleThresholdCm: number;
  pickDistCm: number;
  gripClosedDeg: number;
  motorPwm: number;
  maxLoadKg: number;
  singlePayloadWeightKg: number;
  weightDemoEnabled: boolean;
  obstacles: ArenaObstacle[];
  cylinderPos: Point;
  targetPos: Point;
  cameraMode: CameraMode;
  yoloEnabled: boolean;
  slamEnabled: boolean;
  pipEnabled: boolean;
  ghostRaceEnabled: boolean;
  multiSortEnabled: boolean;
  wallDrawMode: boolean;
  wiringFaults: WiringFaultConfig;
  manualKeys: ManualKeys;
}

export interface QueuePayloadItem {
  id: number;
  label: string;
  color: string;
  weightKg: number;
  startX: number;
  startZ: number;
  curX: number;
  curZ: number;
  targetX: number;
  targetZ: number;
  done: boolean;
  rejected: boolean;
}

/** Mutable physics state, stepped at frame rate outside React. */
export interface RobotState {
  x: number;
  z: number;
  heading: number;
  state: RobotFsmState;
  subStageText: string;
  stepNum: number;
  activeCodeLine: number;
  gripAngle: number;
  targetGripAngle: number;
  hasCylinder: boolean;
  leftPwm: number;
  rightPwm: number;
  in1: number;
  in2: number;
  in3: number;
  in4: number;
  distanceCm: number;
  echoUs: number;
  avoidState: AvoidState;
  avoidTimer: number;
  brakeReflexCooldown: number;
  plannedPath: Point[];
  pathIdx: number;
  lastPlanSig: string;
  pathBlocked: boolean;
  stateTimer: number;
  overloadStraining: boolean;
  overloadSoundPlayed: boolean;
  singleRejected: boolean;
  singleDelivered: boolean;
  wheelRotL: number;
  wheelRotR: number;
  trailPoints: Point[];
  lastTrailTime: number;
  multiIdx: number;
  multiPayloads: QueuePayloadItem[];
  ghostX: number;
  ghostZ: number;
  ghostCrashed: boolean;
  ghostStatus: string;
}

export interface StageTelemetry {
  x: number;
  z: number;
  headingDeg: number;
  state: RobotFsmState;
  subStageText: string;
  stepNum: number;
  activeCodeLine: number;
  distanceCm: number;
  echoUs: number;
  gripAngle: number;
  servoPulseMs: number;
  hasCylinder: boolean;
  leftPwm: number;
  rightPwm: number;
  in1: number;
  in2: number;
  in3: number;
  in4: number;
  motorCurrentMa: number;
  batteryVoltage: number;
  sortedCount: number;
  totalPayloads: number;
  ghostStatus: string;
  activePayloadWeightKg: number;
  maxLoadKg: number;
  isOverloaded: boolean;
}

/** Per-frame view of the world handed to every simulation step function. */
export interface StepContext {
  rp: RobotState;
  cur: SimInputs;
  dt: number;
  now: number;
  /** Closest obstacle (payload excluded) seen by the sonar, in cm. */
  obsCm: number;
  linSpd: number;
  turnSpd: number;
  isQueueMode: boolean;
  activeItem: QueuePayloadItem;
  pickPos: Point;
  targetPos: Point;
  weightKg: number;
  setCylinderPos: (pos: Point) => void;
  onOverload: () => void;
}
