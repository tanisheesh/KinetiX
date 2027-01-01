import * as THREE from "three";
import { HARDWARE_MODULES } from "@/lib/hardware-modules";
import { resolveMission } from "@/lib/sim/step-robot";
import type {
  Point,
  QueuePayloadItem,
  RobotState,
  SimInputs,
  StageTelemetry,
} from "@/lib/sim/types";

type Tone = "amber" | "green" | "red" | "orange" | "muted";

export interface ProjectedTag {
  id: string;
  code: string;
  title: string;
  sub: string;
  tone: Tone;
  x: number;
  y: number;
}

export interface DetectionBox {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageOverlay {
  worldTags: ProjectedTag[];
  partTags: ProjectedTag[];
  detections: DetectionBox[];
}

export const EMPTY_OVERLAY: StageOverlay = { worldTags: [], partTags: [], detections: [] };

type Projector = (x: number, y: number, z: number) => { x: number; y: number } | null;

export function createProjector(camera: THREE.Camera, container: HTMLElement): Projector {
  const v = new THREE.Vector3();
  return (x, y, z) => {
    v.set(x, y, z).project(camera);
    if (v.z > 1) return null;
    return {
      x: ((v.x + 1) * container.clientWidth) / 2,
      y: ((-v.y + 1) * container.clientHeight) / 2,
    };
  };
}

function queueTag(p: QueuePayloadItem, maxLoadKg: number): Omit<ProjectedTag, "id" | "x" | "y"> {
  const title = p.label;
  const limit = `Limit: ≤${maxLoadKg}kg`;
  if (p.rejected) {
    return { code: "REJECTED", title, sub: `${p.weightKg}kg > ${maxLoadKg}kg MAX!`, tone: "red" };
  }
  const tone = p.weightKg > maxLoadKg ? "orange" : "green";
  return { code: p.done ? "DELIVERED" : `${p.weightKg.toFixed(0)} KG`, title, sub: limit, tone };
}

function singleTag(rp: RobotState, cur: SimInputs): Omit<ProjectedTag, "id" | "x" | "y"> {
  const { singlePayloadWeightKg: weight, maxLoadKg } = cur;
  if (rp.singleRejected) {
    const sub = `${weight}kg > ${maxLoadKg}kg MAX`;
    return { code: "REJECTED", title: "OVERWEIGHT!", sub, tone: "red" };
  }
  const tone = weight > maxLoadKg ? "red" : "amber";
  return { code: `${weight} KG`, title: "PICK OBJECT", sub: `Max Limit: ${maxLoadKg}kg`, tone };
}

function projectWorldTags(
  project: Projector,
  rp: RobotState,
  cur: SimInputs,
  telemetry: StageTelemetry,
  pickPos: Point,
  targetPos: Point
): ProjectedTag[] {
  const tags: ProjectedTag[] = [];
  const add = (
    id: string,
    at: [number, number, number],
    tag: Omit<ProjectedTag, "id" | "x" | "y">
  ) => {
    const screen = project(...at);
    if (screen) tags.push({ id, ...tag, ...screen });
  };

  add("t-start", [-6.4, 0.25, -1.1], {
    code: "ZONE_01",
    title: "START DOCK",
    sub: "Boot & Init (90° Open)",
    tone: "muted",
  });
  if (cur.multiSortEnabled || cur.weightDemoEnabled) {
    for (const [idx, p] of rp.multiPayloads.entries()) {
      if (idx === rp.multiIdx && rp.hasCylinder) continue;
      add(`t-q-${idx}`, [p.curX, 0.92, p.curZ], queueTag(p, cur.maxLoadKg));
    }
  } else if (!rp.hasCylinder) {
    add("t-cyl", [pickPos.x, 0.9, pickPos.z], singleTag(rp, cur));
  }
  for (const [idx, o] of cur.obstacles.entries()) {
    add(`t-obs-${o.id}`, [o.x, o.h + 0.35, o.z], {
      code: `OBS_${String(idx + 1).padStart(2, "0")}`,
      title: o.label,
      sub: `Avoid ≤ ${cur.obstacleThresholdCm}cm [Drag]`,
      tone: "red",
    });
  }
  add("t-target", [targetPos.x, 0.3, targetPos.z - 1.05], {
    code: "ZONE_03",
    title: "TARGET DROP",
    sub: "Release at 90°",
    tone: "green",
  });
  if (cur.ghostRaceEnabled) {
    add("t-ghost", [rp.ghostX, 0.95, rp.ghostZ], {
      code: "LEGACY_BOT",
      title: rp.ghostCrashed ? "COLLISION HALTED!" : "OPEN-LOOP PATH",
      sub: rp.ghostStatus,
      tone: "red",
    });
  }
  add("t-robot", [rp.x, 1.28, rp.z], {
    code: rp.state,
    title: `d = ${rp.distanceCm.toFixed(1)} cm`,
    sub: `${telemetry.motorCurrentMa}mA · ${telemetry.batteryVoltage}V`,
    tone: "amber",
  });
  return tags;
}

function projectPartTags(
  project: Projector,
  partGroups: Record<string, THREE.Group>
): ProjectedTag[] {
  const tags: ProjectedTag[] = [];
  const world = new THREE.Vector3();
  for (const mod of HARDWARE_MODULES) {
    const group = partGroups[mod.id];
    if (!group) continue;
    group.getWorldPosition(world);
    const screen = project(world.x, world.y + 0.52, world.z);
    if (!screen) continue;
    tags.push({
      id: mod.id,
      code: mod.code,
      title: mod.shortName,
      sub: mod.busTag,
      tone: "amber",
      ...screen,
    });
  }
  return tags;
}

/** Simulated vision overlay: boxes come from known object positions, not from a model. */
function projectDetections(project: Projector, cur: SimInputs, pickPos: Point): DetectionBox[] {
  const boxes: DetectionBox[] = [];
  const payload = project(pickPos.x, 0.3, pickPos.z);
  if (payload) {
    boxes.push({
      id: "yolo-cyl",
      label: "CYLINDER_PAYLOAD 0.98",
      color: "#ffb300",
      x: payload.x - 44,
      y: payload.y - 44,
      w: 88,
      h: 88,
    });
  }
  for (const o of cur.obstacles) {
    const screen = project(o.x, o.h / 2, o.z);
    if (!screen) continue;
    boxes.push({
      id: `yolo-${o.id}`,
      label: `OBSTACLE_${o.type.toUpperCase()} 0.95`,
      color: "#ff2a2a",
      x: screen.x - 54,
      y: screen.y - 50,
      w: 108,
      h: 100,
    });
  }
  return boxes;
}

/** Projects every label and detection box to screen space for the HTML overlay. */
export function buildOverlay(
  project: Projector,
  partGroups: Record<string, THREE.Group>,
  rp: RobotState,
  cur: SimInputs,
  telemetry: StageTelemetry
): StageOverlay {
  const { pickPos, targetPos } = resolveMission(rp, cur);
  const isXray = cur.cameraMode === "xray";
  return {
    worldTags: isXray ? [] : projectWorldTags(project, rp, cur, telemetry, pickPos, targetPos),
    partTags: isXray ? projectPartTags(project, partGroups) : [],
    detections: cur.yoloEnabled ? projectDetections(project, cur, pickPos) : [],
  };
}
