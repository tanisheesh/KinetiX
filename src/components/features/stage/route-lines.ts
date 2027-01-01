import * as THREE from "three";
import type { Point, RobotState } from "@/lib/sim/types";

const MAX_TRAIL = 350;
const MAX_ROUTE = 120;
const TRAIL_INTERVAL_MS = 100;

function createFloorLine(scene: THREE.Scene, maxPoints: number, material: THREE.LineBasicMaterial) {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(maxPoints * 3), 3);
  geometry.setAttribute("position", position);
  geometry.setDrawRange(0, 0);
  const line = new THREE.Line(geometry, material);
  line.frustumCulled = false;
  scene.add(line);

  return (points: Point[], y: number) => {
    const count = Math.min(points.length, maxPoints);
    for (let i = 0; i < count; i++) position.setXYZ(i, points[i].x, y, points[i].z);
    position.needsUpdate = true;
    geometry.setDrawRange(0, count);
  };
}

/** Amber driven trail and green A* route on the arena floor. */
export function createRouteLines(scene: THREE.Scene) {
  const drawTrail = createFloorLine(
    scene,
    MAX_TRAIL,
    new THREE.LineBasicMaterial({ color: "#ffb300" })
  );
  const drawRoute = createFloorLine(
    scene,
    MAX_ROUTE,
    new THREE.LineBasicMaterial({ color: "#00e676", transparent: true, opacity: 0.85 })
  );

  return (rp: RobotState, now: number) => {
    if (now - rp.lastTrailTime <= TRAIL_INTERVAL_MS) return;
    rp.lastTrailTime = now;
    rp.trailPoints.push({ x: rp.x, z: rp.z });
    if (rp.trailPoints.length > MAX_TRAIL) rp.trailPoints.shift();
    drawTrail(rp.trailPoints, 0.03);

    const isDriving = rp.state === "SEARCH" || rp.state === "CARRY";
    drawRoute(isDriving ? [rp, ...rp.plannedPath.slice(rp.pathIdx)] : [], 0.045);
  };
}
