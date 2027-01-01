import type { ArenaObstacle } from "@/lib/kinetix-data";
import type { Point } from "./types";

type Box = Pick<ArenaObstacle, "x" | "z" | "w" | "d" | "angle">;

/**
 * Rotates a world point into the local frame of an obstacle. Uses the Three.js
 * `rotation.y` convention, so the collision box matches the rendered wall.
 */
export function toObstacleLocal(px: number, pz: number, box: Box): Point {
  const cosA = Math.cos(box.angle);
  const sinA = Math.sin(box.angle);
  const dx = px - box.x;
  const dz = pz - box.z;
  return { x: dx * cosA - dz * sinA, z: dx * sinA + dz * cosA };
}

/** Rotates a local direction of an obstacle back to world axes. */
export function toWorldDirection(lx: number, lz: number, box: Box): Point {
  const cosA = Math.cos(box.angle);
  const sinA = Math.sin(box.angle);
  return { x: lx * cosA + lz * sinA, z: -lx * sinA + lz * cosA };
}

/** Distance from a point to the nearest obstacle edge; negative when inside one. */
export function minSignedDistToObstacles(
  wx: number,
  wz: number,
  obstacles: readonly Box[]
): number {
  let minD = 999;
  for (const o of obstacles) {
    const local = toObstacleLocal(wx, wz, o);
    const dxBox = Math.abs(local.x) - o.w * 0.5;
    const dzBox = Math.abs(local.z) - o.d * 0.5;
    const outside = Math.hypot(Math.max(0, dxBox), Math.max(0, dzBox));
    const inside = Math.min(0, Math.max(dxBox, dzBox));
    minD = Math.min(minD, outside + inside);
  }
  return minD;
}

/** True when a disk of `minRadius` can slide from a to b inside the arena. */
export function hasSegmentClearance(
  a: Point,
  b: Point,
  obstacles: readonly Box[],
  minRadius: number
): boolean {
  const steps = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.16));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const px = a.x + (b.x - a.x) * t;
    const pz = a.z + (b.z - a.z) * t;
    if (Math.abs(pz) > 3.45) return false;
    if (minSignedDistToObstacles(px, pz, obstacles) < minRadius) return false;
  }
  return true;
}

/**
 * World-space push that moves a disk out of an obstacle along the shallowest
 * local axis, or null when they do not overlap.
 */
export function pushOutOfObstacle(
  px: number,
  pz: number,
  radius: number,
  box: Box
): Point | null {
  const local = toObstacleLocal(px, pz, box);
  const overlapX = box.w * 0.5 + radius - Math.abs(local.x);
  const overlapZ = box.d * 0.5 + radius - Math.abs(local.z);
  if (overlapX <= 0 || overlapZ <= 0) return null;
  if (overlapX < overlapZ) {
    return toWorldDirection((local.x < 0 ? -1 : 1) * overlapX, 0, box);
  }
  return toWorldDirection(0, (local.z < 0 ? -1 : 1) * overlapZ, box);
}
