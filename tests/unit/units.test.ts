import { describe, expect, it } from "vitest";
import { createWall } from "@/lib/sim/obstacle-factory";
import { cmToEchoUs, worldToSonarCm, wrapAngle } from "@/lib/sim/units";
import { makeObstacle } from "./helpers";

describe("sonar conversions", () => {
  it("converts world units to cm inside the 2–120 cm range", () => {
    expect(worldToSonarCm(2)).toBe(30);
    expect(worldToSonarCm(0)).toBe(2);
    expect(worldToSonarCm(99)).toBe(120);
  });

  it("converts cm to echo time at 58 µs per cm", () => {
    expect(cmToEchoUs(20)).toBe(1160);
  });
});

describe("wrapAngle", () => {
  it("keeps angles within ±π", () => {
    expect(wrapAngle(0)).toBe(0);
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(Math.PI);
    expect(wrapAngle(-2.5 * Math.PI)).toBeCloseTo(-Math.PI / 2);
  });
});

describe("createWall", () => {
  it("snaps to the half-unit grid and stays on the deck", () => {
    expect(createWall([], 1.26, -0.2)).toMatchObject({ x: 1.5, z: -0 });
    expect(createWall([], 50, -50)).toMatchObject({ x: 6, z: -3.5 });
  });

  // Regression: ids came from the last four digits of the clock and could collide.
  it("never reuses an id, even after a wall was removed", () => {
    const walls = [makeObstacle({ id: "wall-1" }), makeObstacle({ id: "wall-3" })];
    expect(createWall(walls, 0, 0).id).toBe("wall-4");
  });
});
