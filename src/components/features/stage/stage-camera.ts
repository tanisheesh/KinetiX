import * as THREE from "three";
import type { CameraMode, RobotState, SimInputs } from "@/lib/sim/types";
import { pointAhead } from "@/lib/sim/units";

export interface OrbitState {
  radius: number;
  theta: number;
  phi: number;
  target: THREE.Vector3;
}

/** In front of the sonar cans; any closer and the sensor board fills the view. */
const NOSE_OFFSET = 0.98;

const aspectOf = (el: HTMLElement) => el.clientWidth / Math.max(1, el.clientHeight);

/** Narrow screens start further out so the whole arena stays visible. */
export function createOrbitState(container: HTMLElement): OrbitState {
  const aspect = aspectOf(container);
  let radius = 10.8;
  if (aspect < 0.85) radius = 14.8;
  else if (aspect < 1.15) radius = 12.4;
  return {
    radius,
    theta: -0.16,
    phi: aspect < 0.85 ? 0.82 : 0.9,
    target: new THREE.Vector3(-0.5, 0.3, 0.1),
  };
}

function topHeight(container: HTMLElement): number {
  const aspect = aspectOf(container);
  if (aspect < 0.85) return 19.5;
  return aspect < 1.15 ? 16.5 : 14.2;
}

/** Moves the main camera for the selected view mode. */
export function updateCamera(
  camera: THREE.PerspectiveCamera,
  mode: CameraMode,
  rp: RobotState,
  orbit: OrbitState,
  container: HTMLElement,
  dt: number
): void {
  const views: Record<CameraMode, () => void> = {
    xray: () => {
      camera.position.lerp(new THREE.Vector3(rp.x + 1.9, 2.7, rp.z + 3.1), dt * 5);
      camera.lookAt(rp.x + 0.1, 0.65, rp.z);
    },
    chase: () => {
      const behind = pointAhead(rp, -4.0);
      const ahead = pointAhead(rp, 2.4);
      camera.position.lerp(new THREE.Vector3(behind.x, 2.5, behind.z), dt * 6);
      camera.lookAt(ahead.x, 0.35, ahead.z);
    },
    pov: () => {
      const nose = pointAhead(rp, NOSE_OFFSET);
      const ahead = pointAhead(rp, 4.5);
      camera.position.set(nose.x, 0.72, nose.z);
      camera.lookAt(ahead.x, 0.3, ahead.z);
    },
    top: () => {
      camera.position.lerp(new THREE.Vector3(-0.5, topHeight(container), 0.01), dt * 6);
      camera.lookAt(-0.5, 0, 0);
    },
    orbit: () => {
      const { radius, theta, phi, target } = orbit;
      camera.position.set(
        target.x + radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(target);
    },
  };
  views[mode]();
}

/** Renders the main view, then the nose camera into a scissored corner of the same context. */
export function renderViews(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  pipCamera: THREE.PerspectiveCamera,
  rp: RobotState,
  cur: SimInputs,
  container: HTMLElement
): void {
  const width = container.clientWidth;
  const height = container.clientHeight;
  renderer.setViewport(0, 0, width, height);
  renderer.setScissor(0, 0, width, height);
  renderer.setScissorTest(true);
  renderer.clear();
  renderer.render(scene, camera);

  if (!cur.pipEnabled || cur.cameraMode === "pov" || width <= 320) return;
  const small = width < 640;
  const pip = small ? { w: 132, h: 88, margin: 8 } : { w: 196, h: 128, margin: 12 };
  const nose = pointAhead(rp, NOSE_OFFSET);
  const ahead = pointAhead(rp, 4.2);
  pipCamera.aspect = pip.w / pip.h;
  pipCamera.updateProjectionMatrix();
  pipCamera.position.set(nose.x, 0.68, nose.z);
  pipCamera.lookAt(ahead.x, 0.28, ahead.z);

  const x = width - pip.w - pip.margin;
  renderer.setViewport(x, pip.margin, pip.w, pip.h);
  renderer.setScissor(x, pip.margin, pip.w, pip.h);
  renderer.clearDepth();
  renderer.render(scene, pipCamera);
}
