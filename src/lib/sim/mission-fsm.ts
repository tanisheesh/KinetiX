import { computeStandoffPoint, navigateToGoal, spinTowards } from "./navigation";
import { setDrive } from "./robot-state";
import type { Point, StepContext } from "./types";
import { cmToEchoUs, pointAhead, roundPoint, WORLD_TO_CM, wrapAngle } from "./units";

/** Distance from the chassis centre to a clamped payload. */
export const CARRY_OFFSET = 1.44;
/** Above this closed angle the jaws are too wide to hold the cylinder. */
const SLIP_ANGLE_DEG = 52;

const kg = (value: number) => `${value.toFixed(1)} kg`;

function dropPayload(ctx: StepContext, pos: Point): void {
  if (ctx.isQueueMode) {
    ctx.activeItem.curX = pos.x;
    ctx.activeItem.curZ = pos.z;
  } else {
    ctx.setCylinderPos(roundPoint(pos));
  }
}

/** Moves on to the next queued payload. Returns false when the queue is finished. */
function advanceQueue(ctx: StepContext): boolean {
  const { rp } = ctx;
  if (!ctx.isQueueMode || rp.multiIdx >= rp.multiPayloads.length - 1) return false;
  rp.multiIdx += 1;
  rp.state = "SEARCH";
  rp.lastPlanSig = "";
  rp.stepNum = 2;
  rp.activeCodeLine = 3;
  return true;
}

function finishMission(ctx: StepContext, text: string): void {
  const { rp } = ctx;
  rp.state = "DONE";
  rp.stepNum = 12;
  rp.activeCodeLine = 15;
  rp.subStageText = text;
  setDrive(rp, "stop");
}

function stepSearch(ctx: StepContext): void {
  const { rp, cur, dt, linSpd, pickPos } = ctx;
  rp.targetGripAngle = 90;
  const jaw = pointAhead(rp, 1.38);
  const jawCm = Math.hypot(pickPos.x - jaw.x, pickPos.z - jaw.z) * WORLD_TO_CM;
  const centerDist = Math.hypot(pickPos.x - rp.x, pickPos.z - rp.z);
  const angleToCyl = Math.atan2(pickPos.z - rp.z, pickPos.x - rp.x);
  const angleErr = wrapAngle(angleToCyl - rp.heading);

  rp.distanceCm = Math.min(rp.distanceCm, Math.max(2.5, jawCm));
  rp.echoUs = cmToEchoUs(rp.distanceCm);

  const jawsAligned = centerDist <= 1.46 && Math.abs(angleErr) < 0.14;
  if ((jawCm <= cur.pickDistCm || jawsAligned) && centerDist >= 1.18) {
    rp.state = "PICK";
    rp.stateTimer = 0;
    rp.avoidState = "NONE";
    rp.overloadStraining = false;
    rp.overloadSoundPlayed = false;
    rp.stepNum = 5;
    rp.activeCodeLine = 6;
    rp.subStageText = `CLAMPING PAYLOAD (${kg(ctx.weightKg)}) // SENSING LOAD TORQUE...`;
    setDrive(rp, "stop");
    return;
  }

  if (centerDist > 1.92) {
    navigateToGoal(ctx, computeStandoffPoint(ctx, pickPos), true);
    return;
  }

  rp.stepNum = 4;
  rp.activeCodeLine = 3;
  if (centerDist < 1.28) {
    Object.assign(rp, moveAlong(rp, angleToCyl, -linSpd * 0.6 * dt));
    setDrive(rp, "reverse", 120);
    rp.subStageText = "STANDOFF ALIGNMENT // BACKING UP TO POSITION JAWS OUTSIDE PAYLOAD";
  } else if (Math.abs(angleErr) > 0.09) {
    spinTowards(ctx, angleErr, 1.2);
    rp.subStageText = "ALIGNING GRIPPER JAWS WITH PAYLOAD // ZERO-RADIUS SPIN";
  } else {
    rp.heading = angleToCyl;
    Object.assign(rp, pointAhead(rp, linSpd * 0.5 * dt));
    setDrive(rp, "forward", 115);
    rp.subStageText = `CREEPING JAWS TO PAYLOAD // d = ${rp.distanceCm.toFixed(1)} cm (TARGET ≤ ${cur.pickDistCm} cm)`;
  }
}

function moveAlong(from: Point, heading: number, distance: number): Point {
  return pointAhead({ x: from.x, z: from.z, heading }, distance);
}

function stepPick(ctx: StepContext): void {
  const { rp, cur, dt } = ctx;
  rp.stateTimer += dt * cur.simSpeed;
  if (ctx.weightKg > cur.maxLoadKg) {
    rejectOverload(ctx);
    return;
  }

  rp.targetGripAngle = cur.gripClosedDeg;
  rp.overloadStraining = false;
  setDrive(rp, "stop");
  if (rp.stateTimer > 0.45) {
    rp.hasCylinder = true;
    rp.stepNum = 6;
    rp.activeCodeLine = 8;
    rp.subStageText = `WEIGHT CHECK PASSED (${kg(ctx.weightKg)} ≤ ${kg(cur.maxLoadKg)} MAX) // LOCKING PAYLOAD`;
  }
  if (rp.stateTimer > 1.05) {
    rp.state = "CARRY";
    rp.stateTimer = 0;
    rp.avoidState = "NONE";
    rp.lastPlanSig = "";
    rp.stepNum = 7;
    rp.activeCodeLine = 11;
  }
}

/** Clamp → stall → release and back up → skip to the next payload or halt. */
function rejectOverload(ctx: StepContext): void {
  const { rp, cur, dt, linSpd, weightKg } = ctx;
  if (rp.stateTimer < 0.45) {
    rp.targetGripAngle = cur.gripClosedDeg;
    rp.activeCodeLine = 6;
    rp.subStageText = `CLAMPING PAYLOAD (${kg(weightKg)}) // MEASURING STALL CURRENT...`;
    return;
  }
  if (rp.stateTimer < 1.35) {
    rp.targetGripAngle = cur.gripClosedDeg;
    rp.overloadStraining = true;
    rp.activeCodeLine = 7;
    notifyOverload(ctx);
    rp.subStageText = `CANNOT LIFT PAYLOAD! WEIGHT ${kg(weightKg)} EXCEEDS MAX LIMIT (${kg(cur.maxLoadKg)}) // SERVO STALL!`;
    return;
  }

  rp.overloadStraining = false;
  if (rp.stateTimer < 2.0) {
    rp.targetGripAngle = 90;
    rp.hasCylinder = false;
    rp.activeCodeLine = 7;
    if (ctx.isQueueMode) ctx.activeItem.rejected = true;
    else rp.singleRejected = true;
    Object.assign(rp, pointAhead(rp, -linSpd * 0.65 * dt));
    setDrive(rp, "reverse", 130);
    rp.subStageText = `REJECTED ${kg(weightKg)} OVERWEIGHT OBJECT // RELEASING JAWS (90°) & BACKING UP`;
    return;
  }

  setDrive(rp, "stop");
  if (advanceQueue(ctx)) {
    const next = rp.multiPayloads[rp.multiIdx];
    rp.subStageText = `SKIPPED ${kg(weightKg)} OVERLOAD // REROUTING TO ${next.label} (${kg(next.weightKg)})`;
  } else {
    finishMission(
      ctx,
      `MISSION HALTED // CANNOT CARRY ${kg(weightKg)} (EXCEEDS ${kg(cur.maxLoadKg)} MAX CAPACITY)`
    );
  }
}

/** Plays the overload sound once per attempt. */
export function notifyOverload(ctx: StepContext): void {
  if (ctx.rp.overloadSoundPlayed) return;
  ctx.rp.overloadSoundPlayed = true;
  ctx.onOverload();
}

function stepCarry(ctx: StepContext): void {
  const { rp, cur, dt, targetPos } = ctx;
  rp.targetGripAngle = cur.gripClosedDeg;
  rp.stateTimer += dt * cur.simSpeed;

  if (cur.gripClosedDeg > SLIP_ANGLE_DEG && rp.hasCylinder && rp.stateTimer > 0.8) {
    rp.hasCylinder = false;
    dropPayload(ctx, roundPoint(pointAhead(rp, CARRY_OFFSET)));
    rp.state = "DONE";
    setDrive(rp, "stop");
    rp.subStageText = `PAYLOAD SLIP FAULT // GRIP_CLOSED_DEG (${cur.gripClosedDeg}°) TOO WIDE — CYLINDER DROPPED!`;
    return;
  }

  const carried = pointAhead(rp, CARRY_OFFSET);
  const payloadDist = Math.hypot(targetPos.x - carried.x, targetPos.z - carried.z);
  const roverDist = Math.hypot(targetPos.x - rp.x, targetPos.z - rp.z);
  if (payloadDist >= 0.62 && roverDist >= 0.9) {
    navigateToGoal(ctx, targetPos, false);
    return;
  }

  rp.state = "PLACE";
  rp.stateTimer = 0;
  rp.avoidState = "NONE";
  rp.stepNum = 10;
  rp.activeCodeLine = 14;
  rp.subStageText = "TARGET DROP ZONE REACHED // OPENING SG90 GRIPPER TO 90°";
  setDrive(rp, "stop");
}

function stepPlace(ctx: StepContext): void {
  const { rp, cur, dt, linSpd, targetPos } = ctx;
  rp.targetGripAngle = 90;
  rp.stateTimer += dt * cur.simSpeed;

  if (rp.stateTimer < 0.55) {
    setDrive(rp, "stop");
    if (rp.hasCylinder && rp.stateTimer > 0.25) {
      rp.hasCylinder = false;
      dropPayload(ctx, targetPos);
      if (ctx.isQueueMode) ctx.activeItem.done = true;
      else rp.singleDelivered = true;
    }
    return;
  }
  if (rp.stateTimer < 1.1) {
    rp.stepNum = 11;
    rp.subStageText = "PAYLOAD DEPOSITED // REVERSING CHASSIS TO CLEAR CYLINDER";
    Object.assign(rp, pointAhead(rp, -linSpd * 0.55 * dt));
    setDrive(rp, "reverse", 115);
    return;
  }
  if (advanceQueue(ctx)) {
    rp.subStageText = "DELIVERED PAYLOAD // RETURNING FOR NEXT OBJECT";
  } else {
    finishMission(
      ctx,
      "MISSION COMPLETE // VALID PAYLOAD(S) DELIVERED AUTONOMOUSLY TO TARGET"
    );
  }
}

const STATE_HANDLERS = {
  SEARCH: stepSearch,
  PICK: stepPick,
  CARRY: stepCarry,
  PLACE: stepPlace,
  DONE: () => undefined,
} as const;

/** Advances the 5-state mission machine by one frame. */
export function stepMission(ctx: StepContext): void {
  STATE_HANDLERS[ctx.rp.state](ctx);
}
