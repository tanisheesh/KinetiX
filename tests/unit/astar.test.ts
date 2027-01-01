import { describe, expect, it } from "vitest";
import { PRESET_SCENARIOS } from "@/lib/kinetix-data";
import { CLEARANCE_RADII, computeAStarPath, GRID_COLS, GRID_ROWS } from "@/lib/sim/astar";
import { hasSegmentClearance } from "@/lib/sim/obstacle-geometry";
import { makeObstacle } from "./helpers";

const start = { x: -6.4, z: 0 };
const goal = { x: 5.2, z: 0 };
const wallAcross = (z: number) => makeObstacle({ z, w: 0.75, d: 1.75 });

describe("computeAStarPath", () => {
  it("uses the documented 57×31 grid", () => {
    expect([GRID_COLS, GRID_ROWS]).toEqual([57, 31]);
  });

  it("drives straight when nothing is in the way", () => {
    expect(computeAStarPath(start, goal, [])).toEqual({ waypoints: [goal], blocked: false });
  });

  it("routes around a wall and ends exactly on the goal", () => {
    const wall = wallAcross(0);
    const route = computeAStarPath(start, goal, [wall]);
    expect(route.blocked).toBe(false);
    expect(route.waypoints.length).toBeGreaterThan(1);
    expect(route.waypoints.at(-1)).toEqual(goal);
  });

  it("reports a fully sealed corridor as blocked", () => {
    const sealed = [-3.5, -1.75, 0, 1.75, 3.5].map(wallAcross);
    expect(computeAStarPath(start, goal, sealed).blocked).toBe(true);
  });

  it.each(PRESET_SCENARIOS)("keeps the chassis clear of every wall in $id", (scenario) => {
    const route = computeAStarPath(start, scenario.targetPos, scenario.obstacles);
    expect(route.blocked).toBe(false);
    const chain = [start, ...route.waypoints];
    const minRadius = Math.min(...CLEARANCE_RADII) * 0.95;
    for (let i = 1; i < chain.length; i++) {
      expect(hasSegmentClearance(chain[i - 1], chain[i], scenario.obstacles, minRadius)).toBe(true);
    }
  });
});
