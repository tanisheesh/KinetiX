import type { ArenaObstacle } from "@/lib/kinetix-data";
import { hasSegmentClearance, minSignedDistToObstacles } from "./obstacle-geometry";
import type { Point } from "./types";
import { clamp } from "./units";

const GRID_X_MIN = -7.25;
const GRID_X_MAX = 6.75;
const GRID_Z_MIN = -3.75;
const GRID_Z_MAX = 3.75;
const GRID_CELL = 0.25;
export const GRID_COLS = Math.round((GRID_X_MAX - GRID_X_MIN) / GRID_CELL) + 1;
export const GRID_ROWS = Math.round((GRID_Z_MAX - GRID_Z_MIN) / GRID_CELL) + 1;

/** Full car + gripper clearance first, then fallbacks that still exceed the car half-width. */
export const CLEARANCE_RADII = [1.35, 1.15, 0.96] as const;
const DIRECT_LINE_CLEARANCE = 1.32;

const NEIGHBOURS = [
  [1, 0, 1.0],
  [-1, 0, 1.0],
  [0, 1, 1.0],
  [0, -1, 1.0],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
] as const;

export interface PlannedRoute {
  waypoints: Point[];
  blocked: boolean;
}

const toCol = (wx: number) => clamp(Math.round((wx - GRID_X_MIN) / GRID_CELL), 0, GRID_COLS - 1);
const toRow = (wz: number) => clamp(Math.round((wz - GRID_Z_MIN) / GRID_CELL), 0, GRID_ROWS - 1);

function cellCenter(idx: number): Point {
  const col = idx % GRID_COLS;
  const row = (idx - col) / GRID_COLS;
  return { x: GRID_X_MIN + col * GRID_CELL, z: GRID_Z_MIN + row * GRID_CELL };
}

/** Soft cost that keeps routes in the middle of corridors and off the rails. */
function proximityPenalty(obsDist: number, wz: number, radius: number): number {
  let penalty = 0;
  if (obsDist < radius + 0.75) penalty += ((radius + 0.75 - obsDist) / 0.75) * 4.5;
  if (Math.abs(wz) > 2.85) penalty += (Math.abs(wz) - 2.85) * 3.5;
  return penalty;
}

function popCheapest(open: number[], fScore: Float32Array): number {
  let best = 0;
  for (let i = 1; i < open.length; i++) {
    if (fScore[open[i]] < fScore[open[best]]) best = i;
  }
  const idx = open[best];
  open[best] = open[open.length - 1];
  open.pop();
  return idx;
}

/** Runs A* for one clearance radius and returns the raw cell chain, or null. */
function searchGrid(
  start: Point,
  goal: Point,
  obstacles: readonly ArenaObstacle[],
  radius: number
): Point[] | null {
  const total = GRID_COLS * GRID_ROWS;
  const gScore = new Float32Array(total).fill(1e9);
  const fScore = new Float32Array(total).fill(1e9);
  const parent = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  const gCol = toCol(goal.x);
  const gRow = toRow(goal.z);
  const startIdx = toRow(start.z) * GRID_COLS + toCol(start.x);
  const goalIdx = gRow * GRID_COLS + gCol;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(gCol - toCol(start.x), gRow - toRow(start.z));
  const open = [startIdx];

  while (open.length > 0) {
    const curIdx = popCheapest(open, fScore);
    if (curIdx === goalIdx) return traceBack(parent, startIdx, goalIdx, goal);
    if (closed[curIdx]) continue;
    closed[curIdx] = 1;

    const cCol = curIdx % GRID_COLS;
    const cRow = (curIdx - cCol) / GRID_COLS;
    const curPos = cellCenter(curIdx);
    const curObsDist = minSignedDistToObstacles(curPos.x, curPos.z, obstacles);

    for (const [dc, dr, stepCost] of NEIGHBOURS) {
      const nCol = cCol + dc;
      const nRow = cRow + dr;
      if (nCol < 0 || nCol >= GRID_COLS || nRow < 0 || nRow >= GRID_ROWS) continue;
      const nIdx = nRow * GRID_COLS + nCol;
      if (closed[nIdx]) continue;

      const { x: wx, z: wz } = cellCenter(nIdx);
      const distFromGoal = Math.hypot(wx - goal.x, wz - goal.z);
      const obsDist = minSignedDistToObstacles(wx, wz, obstacles);

      // A rover that starts inside the halo may only take steps that lead out of it.
      const leavingHalo = curObsDist < radius && obsDist > curObsDist + 0.01;
      if (obsDist < radius && distFromGoal > 0.45 && !leavingHalo) continue;
      if (Math.abs(wz) > 3.35 && distFromGoal > 0.4) continue;

      const tentativeG = gScore[curIdx] + stepCost * (1 + proximityPenalty(obsDist, wz, radius));
      if (tentativeG >= gScore[nIdx]) continue;
      parent[nIdx] = curIdx;
      gScore[nIdx] = tentativeG;
      fScore[nIdx] = tentativeG + Math.hypot(gCol - nCol, gRow - nRow) * 1.05;
      if (!open.includes(nIdx)) open.push(nIdx);
    }
  }
  return null;
}

function traceBack(parent: Int32Array, startIdx: number, goalIdx: number, goal: Point): Point[] {
  const points: Point[] = [];
  let curr = goalIdx;
  while (curr !== -1 && curr !== startIdx) {
    points.push(cellCenter(curr));
    curr = parent[curr];
  }
  points.reverse();
  if (points.length > 0) points.pop();
  points.push({ ...goal });
  return points;
}

/** Line-of-sight smoothing that keeps the C-space radius. */
function smoothRoute(
  chain: Point[],
  obstacles: readonly ArenaObstacle[],
  losRadius: number
): Point[] {
  const smoothed: Point[] = [];
  let anchor = 0;
  while (anchor < chain.length - 1) {
    let furthest = anchor + 1;
    for (let probe = chain.length - 1; probe > anchor + 1; probe--) {
      if (hasSegmentClearance(chain[anchor], chain[probe], obstacles, losRadius)) {
        furthest = probe;
        break;
      }
    }
    smoothed.push(chain[furthest]);
    anchor = furthest;
  }
  return smoothed;
}

/** Plans a route on the 57×31 occupancy grid with C-space inflation for the car body. */
export function computeAStarPath(
  start: Point,
  goal: Point,
  obstacles: readonly ArenaObstacle[]
): PlannedRoute {
  const direct = { waypoints: [{ ...goal }], blocked: false };
  if (obstacles.length === 0) return direct;
  if (hasSegmentClearance(start, goal, obstacles, DIRECT_LINE_CLEARANCE)) return direct;

  for (const radius of CLEARANCE_RADII) {
    const raw = searchGrid(start, goal, obstacles, radius);
    if (raw) {
      const waypoints = smoothRoute([{ ...start }, ...raw], obstacles, radius * 0.95);
      return { waypoints, blocked: false };
    }
  }
  return { waypoints: [{ ...goal }], blocked: true };
}
