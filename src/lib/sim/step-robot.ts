import { resolveCollisions } from "./collisions";
import { notifyOverload, stepMission } from "./mission-fsm";
import { setDrive } from "./robot-state";
import type { RobotState, SimInputs, StepContext } from "./types";
import { clamp, pointAhead, roundPoint } from "./units";

type FrameInfo = Pick<StepContext, "dt" | "now" | "obsCm" | "setCylinderPos" | "onOverload">;

/** Resolves which payload, pick point and drop zone are active this frame. */
export function resolveMission(rp: RobotState, cur: SimInputs) {
  const isQueueMode = cur.multiSortEnabled || cur.weightDemoEnabled;
  const activeItem = rp.multiPayloads[Math.min(rp.multiIdx, rp.multiPayloads.length - 1)];
  return {
    isQueueMode,
    activeItem,
    pickPos: isQueueMode ? { x: activeItem.curX, z: activeItem.curZ } : cur.cylinderPos,
    targetPos: isQueueMode ? { x: activeItem.targetX, z: activeItem.targetZ } : cur.targetPos,
    weightKg: isQueueMode ? activeItem.weightKg : cur.singlePayloadWeightKg,
  };
}

/** Applies an active wiring fault. Returns true when a fault controls the rover. */
function stepWiringFault(ctx: StepContext): boolean {
  const { rp, cur, dt, now } = ctx;
  const faults = cur.wiringFaults;
  if (faults.lowBatteryBrownout) {
    rp.subStageText =
      "BROWNOUT FAULT // Vin = 4.8V (<7.0V MIN) · L298N 2V DROP STALLS MOTORS & RESETS UNO";
    setDrive(rp, "stop");
    return true;
  }
  if (!cur.isRunning) return false;
  if (faults.noCommonGnd) {
    rp.subStageText = "FLOATING LOGIC FAULT // COMMON GND DISCONNECTED · ERRATIC ACTUATION!";
    rp.heading += Math.sin(now * 0.025) * 6.5 * dt;
    Object.assign(rp, pointAhead(rp, Math.cos(now * 0.015) * 0.8 * dt));
    rp.targetGripAngle = Math.sin(now * 0.012) > 0 ? 85 : 35;
    rp.in1 = Math.sin(now * 0.03) > 0 ? 1 : 0;
    rp.in2 = 1 - rp.in1;
    rp.in3 = Math.cos(now * 0.02) > 0 ? 1 : 0;
    rp.in4 = 1 - rp.in3;
    rp.leftPwm = 190;
    rp.rightPwm = 190;
    return true;
  }
  if (faults.swapLeftPolarity) {
    rp.subStageText =
      "POLARITY FAULT // LEFT MOTOR IN1/IN2 SWAPPED · CHASSIS TRAPPED IN SPIN!";
    rp.heading -= ctx.turnSpd * 1.4 * dt;
    setDrive(rp, "spinLeft", cur.motorPwm);
    return true;
  }
  return false;
}

function setTeleopDrive({ rp, cur }: StepContext, lin: number, ang: number): void {
  if (lin !== 0) setDrive(rp, lin > 0 ? "forward" : "reverse", cur.motorPwm);
  else if (ang !== 0) setDrive(rp, ang > 0 ? "spinRight" : "spinLeft", cur.motorPwm);
  else setDrive(rp, "stop");
}

function stepTeleop(ctx: StepContext): void {
  const { rp, cur, dt, linSpd, turnSpd, pickPos, weightKg } = ctx;
  const keys = cur.manualKeys;
  const lin = (keys.w ? linSpd : 0) - (keys.s ? linSpd * 0.8 : 0);
  const ang = (keys.d ? turnSpd : 0) - (keys.a ? turnSpd : 0);
  rp.heading += ang * dt;
  Object.assign(rp, pointAhead(rp, lin * dt));
  setTeleopDrive(ctx, lin, ang);
  rp.targetGripAngle = keys.gripClosed ? cur.gripClosedDeg : 90;
  rp.subStageText = "MANUAL WASD TELEOP OVERRIDE // SPACEBAR TOGGLES SG90 GRIPPER";

  const jaw = pointAhead(rp, 1.35);
  if (!keys.gripClosed) {
    rp.overloadStraining = false;
    rp.overloadSoundPlayed = false;
    if (rp.hasCylinder) {
      rp.hasCylinder = false;
      ctx.setCylinderPos(roundPoint(jaw));
      rp.state = "SEARCH";
    }
    return;
  }
  if (rp.hasCylinder || Math.hypot(pickPos.x - jaw.x, pickPos.z - jaw.z) >= 0.65) return;
  if (weightKg > cur.maxLoadKg) {
    rp.overloadStraining = true;
    notifyOverload(ctx);
    rp.subStageText = `TELEOP OVERLOAD FAULT // CANNOT LIFT ${weightKg.toFixed(1)} kg (EXCEEDS ${cur.maxLoadKg.toFixed(1)} kg MAX)!`;
    return;
  }
  rp.overloadStraining = false;
  rp.hasCylinder = true;
  rp.state = "CARRY";
}

/** Drives the sensorless comparison rover in a straight line until it hits a wall. */
function stepGhost(ctx: StepContext): void {
  const { rp, cur, dt, linSpd } = ctx;
  if (!cur.ghostRaceEnabled || rp.ghostCrashed) return;
  rp.ghostX += linSpd * 0.92 * dt;
  const hit = cur.obstacles.find(
    (o) =>
      Math.abs(rp.ghostX - o.x) < o.w * 0.65 && Math.abs(rp.ghostZ - o.z) < o.d * 0.85
  );
  if (hit) {
    rp.ghostCrashed = true;
    rp.ghostStatus = `COLLIDED WITH ${hit.label} (NO SONAR)`;
  } else if (rp.ghostX > 5.2) {
    rp.ghostStatus = "MISSED PICK OBJECT (OPEN-LOOP)";
  }
}

/** Steps faults, teleop or the autonomous mission, then collisions and the gripper. */
export function stepRobot(rp: RobotState, cur: SimInputs, frame: FrameInfo): void {
  const spdMult = (cur.motorPwm / 170) * cur.simSpeed;
  const ctx: StepContext = {
    rp,
    cur,
    ...frame,
    ...resolveMission(rp, cur),
    linSpd: 1.65 * spdMult,
    turnSpd: 2.4 * spdMult,
  };
  const isInspecting = cur.cameraMode === "xray";

  if (!stepWiringFault(ctx)) {
    if (cur.mode === "manual") {
      stepTeleop(ctx);
    } else if (cur.isRunning && !isInspecting) {
      stepGhost(ctx);
      rp.brakeReflexCooldown = Math.max(0, rp.brakeReflexCooldown - ctx.dt * cur.simSpeed);
      stepMission(ctx);
    }
  }

  if (!isInspecting) resolveCollisions(ctx);
  rp.x = clamp(rp.x, -7.3, 7.3);
  rp.z = clamp(rp.z, -3.6, 3.6);
  rp.gripAngle += (rp.targetGripAngle - rp.gripAngle) * Math.min(1, ctx.dt * 10);

  if ((cur.isRunning || cur.mode === "manual") && !isInspecting) {
    const spin = ctx.dt * 8.5 * cur.simSpeed;
    rp.wheelRotL += (rp.in1 - rp.in2) * (rp.leftPwm / 255) * spin;
    rp.wheelRotR += (rp.in3 - rp.in4) * (rp.rightPwm / 255) * spin;
  }
}
