import type { ArenaObstacle } from "@/lib/kinetix-data";
import type { Point } from "./types";
import { clamp, roundPoint } from "./units";

const snapToHalf = (value: number) => Math.round(value * 2) / 2;

/** Returns the next free number for ids like `wall-3`, so removed ids never collide. */
function nextNumber(existing: readonly ArenaObstacle[], prefix: string): number {
  const pattern = new RegExp(`^${prefix}-(\\d+)$`);
  const used = existing.map((o) => Number(pattern.exec(o.id)?.[1] ?? 0));
  return Math.max(0, ...used) + 1;
}

/** Creates a maze wall snapped to the 0.5-unit grid. */
export function createWall(
  existing: readonly ArenaObstacle[],
  x: number,
  z: number
): ArenaObstacle {
  const n = nextNumber(existing, "wall");
  return {
    id: `wall-${n}`,
    x: snapToHalf(clamp(x, -6.0, 6.0)),
    z: snapToHalf(clamp(z, -3.5, 3.5)),
    w: 0.75,
    d: 1.75,
    h: 1.15,
    type: "crate",
    label: `MAZE_WALL_${n}`,
    angle: 0,
  };
}

const SHAPES: Record<ArenaObstacle["type"], Pick<ArenaObstacle, "w" | "d" | "angle">> = {
  crate: { w: 1.2, d: 1.3, angle: 0 },
  foam: { w: 1.2, d: 1.3, angle: 0 },
  angled: { w: 1.35, d: 0.5, angle: Math.PI / 4 },
};

/** Creates a crate, 45° deflector or foam block at a position. */
export function createObstacle(
  existing: readonly ArenaObstacle[],
  type: ArenaObstacle["type"],
  at: Point
): ArenaObstacle {
  const n = nextNumber(existing, "obs");
  const labels = {
    crate: `OBSTACLE_${String(n).padStart(2, "0")}`,
    foam: "FOAM ABSORBER",
    angled: "45° DEFLECTOR",
  };
  return { id: `obs-${n}`, ...roundPoint(at), ...SHAPES[type], h: 1.1, type, label: labels[type] };
}
