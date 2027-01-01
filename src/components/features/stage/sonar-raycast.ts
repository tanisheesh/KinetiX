import * as THREE from "three";
import type { Point, RobotState, SimInputs } from "@/lib/sim/types";
import { pointAhead, WORLD_TO_CM, worldToSonarCm, wrapAngle } from "@/lib/sim/units";
import { findTagged } from "./obstacle-meshes";

const HALF_CONE = (7.5 * Math.PI) / 180;
const RAY_OFFSETS = [-HALF_CONE, -HALF_CONE * 0.5, 0, HALF_CONE * 0.5, HALF_CONE];
/** Echo loss: foam absorbs the ping and angled faces deflect it, so both read too far. */
const ECHO_STRETCH: Record<string, number> = { foam: 1.85, angled: 1.45 };
/** 120 cm maximum range at 15 cm per unit. */
const MAX_RANGE = 8.0;

/** Casts five rays across the HC-SR04 cone and returns payload and obstacle ranges. */
export function createSonar(obstacles: THREE.Group) {
  const raycaster = new THREE.Raycaster();
  raycaster.near = 0.05;
  raycaster.far = 10.0;
  const origin = new THREE.Vector3();
  const direction = new THREE.Vector3();

  return (rp: RobotState, pickPos: Point, cur: SimInputs) => {
    // Measured from the front-most contour, including a held payload.
    const front = pointAhead(rp, rp.hasCylinder ? 1.66 : 1.02);
    origin.set(front.x, 0.4, front.z);
    const hasExtraSensor = cur.yoloEnabled || cur.slamEnabled;

    let obstacleRange = MAX_RANGE;
    for (const offset of RAY_OFFSETS) {
      const a = rp.heading + offset;
      raycaster.set(origin, direction.set(Math.cos(a), 0, Math.sin(a)).normalize());
      const hit = raycaster.intersectObjects(obstacles.children, true)[0];
      if (!hit) continue;
      const type = findTagged(hit.object, "obsId", obstacles)?.userData.obsType;
      const stretch = hasExtraSensor ? 1 : (ECHO_STRETCH[type] ?? 1);
      obstacleRange = Math.min(obstacleRange, hit.distance * stretch);
    }

    let totalRange = obstacleRange;
    if (!rp.hasCylinder) {
      const dx = pickPos.x - front.x;
      const dz = pickPos.z - front.z;
      if (Math.abs(wrapAngle(Math.atan2(dz, dx) - rp.heading)) < 0.35) {
        totalRange = Math.min(totalRange, Math.max(0.15, Math.hypot(dx, dz) - 0.21));
      }
    }

    const cm = worldToSonarCm(totalRange);
    return { cm, obsCm: worldToSonarCm(obstacleRange), worldLen: cm / WORLD_TO_CM };
  };
}
