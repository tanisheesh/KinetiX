import * as THREE from "three";
import type { ArenaObstacle } from "@/lib/kinetix-data";
import { createWall } from "@/lib/sim/obstacle-factory";
import type { Point, RobotState, SimInputs } from "@/lib/sim/types";
import { clamp, roundPoint } from "@/lib/sim/units";
import { findTagged } from "./obstacle-meshes";
import type { OrbitState } from "./stage-camera";

interface PointerControlOptions {
  dom: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  orbit: OrbitState;
  obstacles: THREE.Group;
  cylinder: THREE.Group;
  robot: THREE.Group;
  getInputs: () => SimInputs;
  getRobot: () => RobotState;
  updateObstacles: (update: (prev: ArenaObstacle[]) => ArenaObstacle[]) => void;
  setCylinderPos: (pos: Point) => void;
  setSelectedPart: (id: string) => void;
  setDragNotice: (notice: string | null) => void;
}

type Drag = { type: "obstacle"; id: string } | { type: "cylinder" };

const pinchDistance = ([a, b]: TouchList | Touch[]) =>
  Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

/** Wires orbit, pan, zoom, drag, wall drawing and part picking. Returns a detach function. */
export function attachPointerControls(opts: PointerControlOptions): () => void {
  const { dom, camera, orbit } = opts;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const floorHit = new THREE.Vector3();
  let gesture: "orbit" | "pan" | null = null;
  let drag: Drag | null = null;
  let last = { x: 0, y: 0 };
  let pinch: number | null = null;

  const aim = (e: PointerEvent) => {
    const r = dom.getBoundingClientRect();
    pointer.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
  };
  const pick = (root: THREE.Group, key: "obsId" | "partId") => {
    const hit = raycaster.intersectObjects(root.children, true)[0];
    return hit ? findTagged(hit.object, key, root) : null;
  };

  const drawWall = () => {
    const existing = pick(opts.obstacles, "obsId");
    if (existing) {
      const removeId = existing.userData.obsId;
      opts.updateObstacles((prev) => prev.filter((o) => o.id !== removeId));
      return;
    }
    if (!raycaster.ray.intersectPlane(floor, floorHit)) return;
    const { x, z } = floorHit;
    opts.updateObstacles((prev) => [...prev, createWall(prev, x, z)]);
  };

  const startDrag = (): boolean => {
    const obstacle = pick(opts.obstacles, "obsId");
    if (obstacle) {
      drag = { type: "obstacle", id: obstacle.userData.obsId };
      opts.setDragNotice(`REPOSITIONING ${obstacle.userData.label} // RELEASE TO LOCK`);
      return true;
    }
    const cur = opts.getInputs();
    const isSingle = !cur.multiSortEnabled && !cur.weightDemoEnabled;
    if (!isSingle || opts.getRobot().hasCylinder) return false;
    if (raycaster.intersectObjects(opts.cylinder.children, true).length === 0) return false;
    drag = { type: "cylinder" };
    opts.setDragNotice("REPOSITIONING PICK CYLINDER // RELEASE TO LOCK");
    return true;
  };

  const onPointerDown = (e: PointerEvent) => {
    aim(e);
    const cur = opts.getInputs();
    if (e.button === 0 && cur.wallDrawMode) {
      drawWall();
      return;
    }
    if (e.button === 0 && startDrag()) return;
    if (cur.cameraMode === "xray") {
      const part = pick(opts.robot, "partId");
      if (part) {
        opts.setSelectedPart(part.userData.partId);
        return;
      }
    }
    if (e.button === 2 || e.shiftKey) gesture = "pan";
    else if (e.button === 0) gesture = "orbit";
    last = { x: e.clientX, y: e.clientY };
  };

  const moveDragged = (active: Drag) => {
    if (!raycaster.ray.intersectPlane(floor, floorHit)) return;
    const pos = roundPoint({ x: clamp(floorHit.x, -7.0, 7.0), z: clamp(floorHit.z, -3.6, 3.6) });
    if (active.type === "cylinder") {
      opts.setCylinderPos(pos);
      return;
    }
    opts.updateObstacles((prev) => prev.map((o) => (o.id === active.id ? { ...o, ...pos } : o)));
  };

  const onPointerMove = (e: PointerEvent) => {
    if (drag) {
      aim(e);
      moveDragged(drag);
      return;
    }
    if (!gesture || opts.getInputs().cameraMode !== "orbit") return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    last = { x: e.clientX, y: e.clientY };
    if (gesture === "orbit") {
      orbit.theta -= dx * 0.006;
      orbit.phi = clamp(orbit.phi - dy * 0.006, 0.22, 1.42);
    } else {
      orbit.target.x -= dx * 0.012;
      orbit.target.z -= dy * 0.012;
    }
  };

  const endGesture = () => {
    gesture = null;
    if (!drag) return;
    drag = null;
    opts.setDragNotice(null);
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    orbit.radius = clamp(orbit.radius + e.deltaY * 0.008, 3.5, 20);
  };
  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length !== 2) return;
    endGesture();
    pinch = pinchDistance(e.touches);
  };
  const onTouchMove = (e: TouchEvent) => {
    if (e.touches.length !== 2 || pinch === null) return;
    e.preventDefault();
    const dist = pinchDistance(e.touches);
    orbit.radius = clamp(orbit.radius + (pinch - dist) * 0.035, 4.0, 20);
    pinch = dist;
  };
  const onTouchEnd = () => {
    pinch = null;
  };
  const onContextMenu = (e: Event) => e.preventDefault();

  const listeners = new AbortController();
  const { signal } = listeners;
  dom.style.touchAction = "none";
  dom.addEventListener("pointerdown", onPointerDown, { signal });
  window.addEventListener("pointermove", onPointerMove, { signal });
  window.addEventListener("pointerup", endGesture, { signal });
  window.addEventListener("pointercancel", endGesture, { signal });
  dom.addEventListener("wheel", onWheel, { passive: false, signal });
  dom.addEventListener("touchstart", onTouchStart, { passive: true, signal });
  dom.addEventListener("touchmove", onTouchMove, { passive: false, signal });
  dom.addEventListener("touchend", onTouchEnd, { signal });
  dom.addEventListener("contextmenu", onContextMenu, { signal });
  return () => listeners.abort();
}
