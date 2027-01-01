import type * as THREE from "three";
import type { RobotState, SimInputs } from "@/lib/sim/types";
import { CARRY_OFFSET } from "@/lib/sim/mission-fsm";
import { clamp, pointAhead } from "@/lib/sim/units";
import type { createArena } from "./create-arena";
import type { createPayloadMeshes } from "./create-payload-meshes";
import type { RobotRig } from "./create-robot";

type Offset = readonly [number, number, number];

const ASSEMBLED: Offset = [0, 0, 0];
const EXPLODED: Record<string, Offset> = {
  motors: [0, -0.18, 0],
  arduino: [0.35, 0.92, 0.35],
  l298n: [-0.35, 0.7, -0.35],
  hcsr04: [0.55, 0.45, 0],
  servo: [0.85, 0.08, 0],
};

function updatePayloads(
  meshes: ReturnType<typeof createPayloadMeshes>,
  rp: RobotState,
  cur: SimInputs
): void {
  const isQueueMode = cur.multiSortEnabled || cur.weightDemoEnabled;
  const { cylinderGroup, ghostRover } = meshes;
  cylinderGroup.visible = !isQueueMode;
  meshes.multiSortGroup.visible = cur.multiSortEnabled && !cur.weightDemoEnabled;
  meshes.weightDemoGroup.visible = cur.weightDemoEnabled;
  cylinderGroup.scale.setScalar(cur.singlePayloadWeightKg >= 18 ? 1.18 : 1.0);
  const shell = cylinderGroup.children[0] as THREE.Mesh<
    THREE.CylinderGeometry,
    THREE.MeshStandardMaterial
  >;
  shell.material.color.set(cur.singlePayloadWeightKg > cur.maxLoadKg ? "#e11d48" : "#ffb300");

  const held = pointAhead(rp, CARRY_OFFSET);
  if (isQueueMode) {
    const active = cur.weightDemoEnabled ? meshes.weightDemoMeshes : meshes.multiCylMeshes;
    for (const [idx, item] of rp.multiPayloads.entries()) {
      if (idx === rp.multiIdx && rp.hasCylinder) active[idx]?.position.set(held.x, 0.04, held.z);
      else active[idx]?.position.set(item.curX, 0, item.curZ);
    }
  } else if (rp.hasCylinder) {
    cylinderGroup.position.set(held.x, 0.04, held.z);
  } else {
    cylinderGroup.position.set(cur.cylinderPos.x, 0, cur.cylinderPos.z);
  }

  if (cur.isRunning && cur.mode === "auto" && cur.cameraMode !== "xray") {
    ghostRover.visible = cur.ghostRaceEnabled;
  }
  ghostRover.position.set(rp.ghostX, 0, rp.ghostZ);
}

function updateRobot(rig: RobotRig, rp: RobotState, cur: SimInputs, now: number, dt: number) {
  // A rover straining against an overweight payload shudders.
  const shudder = rp.overloadStraining ? 1 : 0;
  rig.robotRoot.position.set(
    rp.x + Math.sin(now * 0.09) * 0.04 * shudder,
    0,
    rp.z + Math.cos(now * 0.11) * 0.035 * shudder
  );
  rig.robotRoot.rotation.y = -rp.heading;

  const openNorm = (rp.gripAngle - 30) / 60;
  rig.leftJaw.rotation.y = 0.05 + openNorm * 0.45;
  rig.rightJaw.rotation.y = -0.05 - openNorm * 0.45;
  for (const { mesh, side } of rig.wheels) {
    mesh.rotation.z = side === "L" ? -rp.wheelRotL : -rp.wheelRotR;
  }

  const ease = Math.min(1, dt * 7);
  for (const [partId, group] of Object.entries(rig.partGroups)) {
    const target = cur.cameraMode === "xray" ? (EXPLODED[partId] ?? ASSEMBLED) : ASSEMBLED;
    group.position.x += (target[0] - group.position.x) * ease;
    group.position.y += (target[1] - group.position.y) * ease;
    group.position.z += (target[2] - group.position.z) * ease;
  }
}

function updateSonarBeam(rig: RobotRig, rp: RobotState, cur: SimInputs, worldLen: number): void {
  const length = clamp(worldLen, 0.3, 6.2);
  const color = rp.distanceCm <= cur.obstacleThresholdCm ? "#ff2a2a" : "#ffb300";
  rig.sonarCone.scale.set(length, 1, length);
  rig.coneMat.color.set(color);
  rig.hitRing.material.color.set(color);
  rig.hitRing.position.set(length, 0, 0);
  rig.slamRing.visible = cur.slamEnabled;
}

interface SceneParts {
  arena: ReturnType<typeof createArena>;
  payloads: ReturnType<typeof createPayloadMeshes>;
  rig: RobotRig;
}

/** Copies the stepped physics state onto the Three.js objects. */
export function updateScene(
  { arena, payloads, rig }: SceneParts,
  rp: RobotState,
  cur: SimInputs,
  frame: { now: number; dt: number; worldLen: number }
): void {
  arena.pickPad.visible = !cur.multiSortEnabled && !cur.weightDemoEnabled;
  arena.targetPad.visible = !cur.multiSortEnabled;
  arena.pickPad.position.set(cur.cylinderPos.x, 0.012, cur.cylinderPos.z);
  arena.targetPad.position.set(cur.targetPos.x, 0.012, cur.targetPos.z);
  updatePayloads(payloads, rp, cur);
  updateRobot(rig, rp, cur, frame.now, frame.dt);
  updateSonarBeam(rig, rp, cur, frame.worldLen);
}
