import type { ArenaObstacle } from "@/lib/kinetix-data";
import { computeAStarPath } from "./astar";
import { minSignedDistToObstacles } from "./obstacle-geometry";
import { setDrive } from "./robot-state";
import type { Point, StepContext } from "./types";
import { pointAhead, WORLD_TO_CM, wrapAngle } from "./units";

const STANDOFF_DIST = 1.5;
const STANDOFF_OFFSETS = [0, 0.4, -0.4, 0.8, -0.8, Math.PI * 0.5, -Math.PI * 0.5, Math.PI];
const CREEP_ZONE_CM = 18;
const CREEP_PWM = 115;

function cylinderAsObstacle(id: string, label: string, pos: Point): ArenaObstacle {
  return { id, ...pos, w: 0.48, d: 0.48, h: 0.62, type: "crate", label, angle: 0 };
}

/** Walls plus every cylinder on the floor, so routes never cross a payload. */
export function getEffectiveObstacles(ctx: StepContext, excludeTarget: boolean): ArenaObstacle[] {
  const { rp, cur } = ctx;
  const list = [...cur.obstacles];
  if (ctx.isQueueMode) {
    for (const [idx, p] of rp.multiPayloads.entries()) {
      if (idx === rp.multiIdx && (rp.hasCylinder || excludeTarget)) continue;
      list.push(cylinderAsObstacle(`cyl-obs-${idx}`, p.label, { x: p.curX, z: p.curZ }));
    }
  } else if (!rp.hasCylinder && !excludeTarget) {
    list.push(cylinderAsObstacle("cyl-obs-main", "PAYLOAD", cur.cylinderPos));
  }
  return list;
}

/** Picks a free parking point 1.5 units from the cylinder, closest to the rover's side. */
export function computeStandoffPoint(ctx: StepContext, cyl: Point): Point {
  const { rp } = ctx;
  const baseAng = Math.atan2(rp.z - cyl.z, rp.x - cyl.x);
  const obstacles = getEffectiveObstacles(ctx, true);
  for (const off of STANDOFF_OFFSETS) {
    const { x, z } = pointAhead({ ...cyl, heading: baseAng + off }, STANDOFF_DIST);
    const insideArena = x > -7.0 && x < 6.5 && Math.abs(z) < 3.2;
    if (insideArena && minSignedDistToObstacles(x, z, obstacles) > 0.95) return { x, z };
  }
  return { x: Math.max(-6.8, cyl.x - STANDOFF_DIST), z: cyl.z };
}

/** Runs the brake → reverse reflex. Returns true while it owns the motors. */
function runAvoidReflex(ctx: StepContext): boolean {
  const { rp, cur, dt, linSpd } = ctx;
  if (rp.avoidState === "BRAKE") {
    setDrive(rp, "brake");
    rp.avoidTimer += dt * cur.simSpeed;
    if (rp.avoidTimer > 0.25) {
      rp.avoidState = "REVERSE_CLEAR";
      rp.avoidTimer = 0;
      rp.subStageText = "BACKING UP FOR TURNING CLEARANCE // L298N REVERSE (S3+S2)";
    }
    return true;
  }
  if (rp.avoidState === "REVERSE_CLEAR") {
    Object.assign(rp, pointAhead(rp, -linSpd * 0.65 * dt));
    setDrive(rp, "reverse", 135);
    rp.avoidTimer += dt * cur.simSpeed;
    if (rp.avoidTimer > 0.48) {
      rp.lastPlanSig = "";
      rp.avoidState = "SPIN_90";
      rp.avoidTimer = 0;
    }
    return true;
  }
  return false;
}

/** Replans only when the goal or the obstacles change, so pathIdx is never reset mid-route. */
function refreshPlan(ctx: StepContext, goal: Point): void {
  const { rp } = ctx;
  const obstacles = getEffectiveObstacles(ctx, false);
  const boxes = obstacles.map((o) => [o.x, o.z, o.w, o.d, o.angle]);
  const sig = `${rp.state}:${goal.x.toFixed(1)},${goal.z.toFixed(1)}:${JSON.stringify(boxes)}`;
  if (sig === rp.lastPlanSig && rp.plannedPath.length > 0) return;
  const route = computeAStarPath(rp, goal, obstacles);
  rp.lastPlanSig = sig;
  rp.plannedPath = route.waypoints.map(({ x, z }) => ({ x, z }));
  rp.pathBlocked = route.blocked;
  rp.pathIdx = 0;
}

function currentWaypoint(ctx: StepContext, goal: Point): Point {
  const { rp } = ctx;
  while (rp.pathIdx < rp.plannedPath.length - 1) {
    const wp = rp.plannedPath[rp.pathIdx];
    if (Math.hypot(wp.x - rp.x, wp.z - rp.z) >= 0.65) break;
    rp.pathIdx += 1;
  }
  return rp.plannedPath[Math.min(rp.pathIdx, rp.plannedPath.length - 1)] ?? goal;
}

/** Spins on the spot towards a heading, never overshooting it. */
export function spinTowards(ctx: StepContext, headingErr: number, rate: number): void {
  const dir = headingErr >= 0 ? 1 : -1;
  const step = dir * Math.min(Math.abs(headingErr), ctx.turnSpd * rate * ctx.dt);
  ctx.rp.heading = wrapAngle(ctx.rp.heading + step);
  setDrive(ctx.rp, dir > 0 ? "spinRight" : "spinLeft", ctx.cur.motorPwm);
}

function describeDriving(ctx: StepContext, creeping: boolean, isSearchPhase: boolean): void {
  const { rp } = ctx;
  const sonar = `${rp.distanceCm.toFixed(1)} cm`;
  const weight = `${ctx.weightKg.toFixed(1)} kg`;
  if (isSearchPhase) {
    rp.stepNum = creeping ? 4 : 3;
    rp.activeCodeLine = 3;
    rp.subStageText = creeping
      ? `CREEPING TO PAYLOAD (${weight}) // d = ${sonar}`
      : `NAVIGATING A* CORRIDOR TO PICK ZONE // SONAR d = ${sonar}`;
    return;
  }
  const routed = rp.plannedPath.length > 1;
  rp.stepNum = routed ? 8 : 9;
  rp.activeCodeLine = routed ? 10 : 11;
  rp.subStageText = routed
    ? `CARRYING ${weight} VIA A* WAYPOINT ${rp.pathIdx + 1}/${rp.plannedPath.length} // SONAR d = ${sonar}`
    : `TRANSPORTING ${weight} PAYLOAD TO TARGET // SONAR CLEAR (${sonar})`;
}

/** Follows the A* route with differential drive, sonar braking and in-place turns. */
export function navigateToGoal(ctx: StepContext, goal: Point, isSearchPhase: boolean): void {
  const { rp, cur, dt, obsCm, linSpd, turnSpd } = ctx;
  if (runAvoidReflex(ctx)) return;

  refreshPlan(ctx, goal);
  if (rp.pathBlocked) {
    setDrive(rp, "stop");
    rp.subStageText =
      "NO VALID PATH // CORRIDOR 100% SEALED BY WALLS — CLICK OR DRAG A WALL TO OPEN GAP!";
    return;
  }

  const wp = currentWaypoint(ctx, goal);
  const headingErr = wrapAngle(Math.atan2(wp.z - rp.z, wp.x - rp.x) - rp.heading);

  const wallAhead = obsCm <= cur.obstacleThresholdCm;
  if (rp.avoidState === "NONE" && wallAhead && rp.brakeReflexCooldown <= 0) {
    rp.avoidState = "BRAKE";
    rp.avoidTimer = 0;
    rp.brakeReflexCooldown = 2.8;
    rp.stepNum = 7;
    rp.activeCodeLine = 8;
    rp.subStageText = `OBSTACLE DETECTED AT d = ${obsCm.toFixed(1)} cm (≤ ${cur.obstacleThresholdCm} cm) // H-BRIDGE BRAKING`;
    return;
  }

  // Past ~22° of error the rover turns in place; the lower exit limit avoids jitter.
  if (Math.abs(headingErr) > (rp.avoidState === "SPIN_90" ? 0.12 : 0.38)) {
    rp.avoidState = "SPIN_90";
    spinTowards(ctx, headingErr, 1.25);
    rp.stepNum = isSearchPhase ? 3 : 8;
    rp.activeCodeLine = isSearchPhase ? 3 : 8;
    rp.subStageText = `A* GRID ROUTING // SPINNING IN PLACE TO WAYPOINT (${rp.pathIdx + 1}/${rp.plannedPath.length})`;
    return;
  }

  rp.avoidState = "NONE";
  const correction = Math.sign(headingErr) * Math.min(Math.abs(headingErr) * 4.0, turnSpd);
  rp.heading = wrapAngle(rp.heading + correction * dt);

  const jaw = pointAhead(rp, 1.35);
  const goalCm = Math.hypot(goal.x - jaw.x, goal.z - jaw.z) * WORLD_TO_CM;
  const creeping = isSearchPhase && goalCm < CREEP_ZONE_CM;
  Object.assign(rp, pointAhead(rp, (creeping ? linSpd * 0.55 : linSpd) * dt));
  setDrive(rp, "forward", creeping ? CREEP_PWM : cur.motorPwm);
  describeDriving(ctx, creeping, isSearchPhase);
}
