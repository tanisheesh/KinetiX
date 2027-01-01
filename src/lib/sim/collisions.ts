import { pushOutOfObstacle } from "./obstacle-geometry";
import type { Point, StepContext } from "./types";
import { pointAhead } from "./units";

/** Disks that cover the rear axle, chassis centre and front axle. */
const WALL_DISKS = [
  { offset: -0.42, radius: 0.74 },
  { offset: 0.15, radius: 0.78 },
  { offset: 0.72, radius: 0.72 },
];
const PAYLOAD_DISKS = [
  { offset: -0.42, minDist: 0.92 },
  { offset: 0.1, minDist: 0.95 },
  { offset: 0.55, minDist: 0.85 },
];

function collideWithWalls(ctx: StepContext): void {
  const { rp, cur } = ctx;
  for (const obs of cur.obstacles) {
    for (const disk of WALL_DISKS) {
      const center = pointAhead(rp, disk.offset);
      const push = pushOutOfObstacle(center.x, center.z, disk.radius, obs);
      if (!push) continue;
      rp.x += push.x;
      rp.z += push.z;
      if (cur.mode === "auto" && cur.isRunning && rp.avoidState !== "REVERSE_CLEAR") {
        rp.avoidState = "REVERSE_CLEAR";
        rp.avoidTimer = 0;
        rp.lastPlanSig = "";
        rp.subStageText = `BUMPER CLEARANCE REFLEX (${obs.label}) // BACKING UP & REPLANNING A* ROUTE`;
      }
    }
  }
}

function floorCylinders(ctx: StepContext): Point[] {
  const { rp, cur } = ctx;
  if (ctx.isQueueMode) {
    return rp.multiPayloads
      .filter((_, idx) => !(idx === rp.multiIdx && rp.hasCylinder))
      .map((p) => ({ x: p.curX, z: p.curZ }));
  }
  return rp.hasCylinder ? [] : [cur.cylinderPos];
}

function collideWithPayloads(ctx: StepContext): void {
  const { rp } = ctx;
  for (const cyl of floorCylinders(ctx)) {
    for (const disk of PAYLOAD_DISKS) {
      const center = pointAhead(rp, disk.offset);
      const dx = center.x - cyl.x;
      const dz = center.z - cyl.z;
      const d = Math.hypot(dx, dz);
      if (d >= disk.minDist || d <= 0.001) continue;
      const push = disk.minDist - d;
      rp.x += (dx / d) * push;
      rp.z += (dz / d) * push;
    }
  }
}

/** Keeps the chassis out of walls and off every payload on the floor. */
export function resolveCollisions(ctx: StepContext): void {
  collideWithWalls(ctx);
  collideWithPayloads(ctx);
}
