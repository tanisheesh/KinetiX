import type { ArenaObstacle } from "@/lib/kinetix-data";
import { clamp } from "./units";

const WALL_ID = /^wall-(\d+)$/;

const snapToHalf = (value: number) => Math.round(value * 2) / 2;

/** Creates a maze wall snapped to the 0.5-unit grid, with an id no other wall uses. */
export function createWall(existing: readonly ArenaObstacle[], x: number, z: number): ArenaObstacle {
  const highest = existing.reduce((max, o) => {
    const match = WALL_ID.exec(o.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return {
    id: `wall-${highest + 1}`,
    x: snapToHalf(clamp(x, -6.0, 6.0)),
    z: snapToHalf(clamp(z, -3.5, 3.5)),
    w: 0.75,
    d: 1.75,
    h: 1.15,
    type: "crate",
    label: `MAZE_WALL_${highest + 1}`,
    angle: 0,
  };
}
