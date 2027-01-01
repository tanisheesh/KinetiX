import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  hasSegmentClearance,
  minSignedDistToObstacles,
  pushOutOfObstacle,
  toObstacleLocal,
} from "@/lib/sim/obstacle-geometry";
import { makeObstacle } from "./helpers";

describe("minSignedDistToObstacles", () => {
  it("returns a large distance when the arena is empty", () => {
    expect(minSignedDistToObstacles(0, 0, [])).toBe(999);
  });

  it("is positive outside, zero on the edge and negative inside", () => {
    const box = [makeObstacle()];
    expect(minSignedDistToObstacles(1.5, 0, box)).toBeCloseTo(1);
    expect(minSignedDistToObstacles(0.5, 0, box)).toBeCloseTo(0);
    expect(minSignedDistToObstacles(0, 0, box)).toBeCloseTo(-0.5);
  });

  it("returns the nearest of several obstacles", () => {
    const boxes = [makeObstacle({ x: 10 }), makeObstacle({ x: 3 })];
    expect(minSignedDistToObstacles(0, 0, boxes)).toBeCloseTo(2.5);
  });
});

describe("rotated obstacles", () => {
  // Regression: collision boxes were rotated the opposite way to the rendered wall.
  it.each([Math.PI / 4, -Math.PI / 4, 0.3])("matches the Three.js mesh at %f rad", (angle) => {
    const wall = makeObstacle({ x: 1, z: -2, w: 3, d: 0.4, angle });
    const mesh = new THREE.Object3D();
    mesh.position.set(wall.x, 0, wall.z);
    mesh.rotation.y = angle;
    mesh.updateMatrixWorld();

    const wallTip = mesh.localToWorld(new THREE.Vector3(1.4, 0, 0));
    const local = toObstacleLocal(wallTip.x, wallTip.z, wall);
    expect(local.x).toBeCloseTo(1.4);
    expect(local.z).toBeCloseTo(0);
    expect(minSignedDistToObstacles(wallTip.x, wallTip.z, [wall])).toBeLessThan(0);
  });

  it("pushes a disk out to the visible face", () => {
    const wall = makeObstacle({ w: 3, d: 0.4, angle: Math.PI / 4 });
    const mesh = new THREE.Object3D();
    mesh.rotation.y = wall.angle;
    mesh.updateMatrixWorld();
    const start = mesh.localToWorld(new THREE.Vector3(0.5, 0, 0.3));

    const push = pushOutOfObstacle(start.x, start.z, 0.5, wall);
    expect(push).not.toBeNull();
    const end = new THREE.Vector3(start.x + (push?.x ?? 0), 0, start.z + (push?.z ?? 0));
    const local = mesh.worldToLocal(end);
    expect(local.x).toBeCloseTo(0.5);
    expect(local.z).toBeCloseTo(0.7);
  });
});

describe("pushOutOfObstacle", () => {
  it("returns null when the disk does not touch the obstacle", () => {
    expect(pushOutOfObstacle(5, 5, 0.5, makeObstacle())).toBeNull();
  });

  it("uses the shallowest axis", () => {
    expect(pushOutOfObstacle(0.9, 0.1, 0.5, makeObstacle())?.x).toBeCloseTo(0.1);
  });
});

describe("hasSegmentClearance", () => {
  it("rejects a segment that passes too close to an obstacle", () => {
    const from = { x: -3, z: 0 };
    const to = { x: 3, z: 0 };
    expect(hasSegmentClearance(from, to, [makeObstacle()], 0.5)).toBe(false);
    expect(hasSegmentClearance(from, to, [makeObstacle({ z: 3 })], 0.5)).toBe(true);
  });

  it("rejects a segment that leaves the drivable deck", () => {
    expect(hasSegmentClearance({ x: 0, z: 3.5 }, { x: 2, z: 3.6 }, [], 0.5)).toBe(false);
  });
});
