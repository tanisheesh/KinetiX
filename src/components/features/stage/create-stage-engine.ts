import * as THREE from "three";
import type { ArenaObstacle } from "@/lib/kinetix-data";
import { resolveMission, stepRobot } from "@/lib/sim/step-robot";
import { buildTelemetry } from "@/lib/sim/telemetry";
import type { Point, RobotState, SimInputs, StageTelemetry } from "@/lib/sim/types";
import { cmToEchoUs } from "@/lib/sim/units";
import { soundEngine } from "@/lib/sound-engine";
import { createArena } from "./create-arena";
import { createPayloadMeshes } from "./create-payload-meshes";
import { createRobot } from "./create-robot";
import { createObstacleLayer, disposeObject } from "./obstacle-meshes";
import { attachPointerControls } from "./pointer-controls";
import { buildOverlay, createProjector, type StageOverlay } from "./project-overlay";
import { createRouteLines } from "./route-lines";
import { createSonar } from "./sonar-raycast";
import { createOrbitState, renderViews, updateCamera } from "./stage-camera";
import { updateScene } from "./update-scene";

/** React state updates run at about 15 Hz while physics follows the display rate. */
const TELEMETRY_INTERVAL_MS = 65;
const MAX_STEP_S = 0.05;

interface StageEngineOptions {
  container: HTMLDivElement;
  getInputs: () => SimInputs;
  getRobot: () => RobotState;
  updateObstacles: (update: (prev: ArenaObstacle[]) => ArenaObstacle[]) => void;
  setCylinderPos: (pos: Point) => void;
  setSelectedPart: (id: string) => void;
  setDragNotice: (notice: string | null) => void;
  onTelemetry: (telemetry: StageTelemetry) => void;
  onOverlay: (overlay: StageOverlay) => void;
  onContextLost: () => void;
}

function createRenderer(container: HTMLElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.autoClear = false;
  return renderer;
}

function playFrameSound(rp: RobotState, cur: SimInputs): void {
  const faults = cur.wiringFaults;
  soundEngine.updateTelemetrySound({
    distanceCm: rp.distanceCm,
    thresholdCm: cur.obstacleThresholdCm,
    gripAngle: rp.targetGripAngle,
    isRunning: cur.isRunning && cur.cameraMode !== "xray",
    state: rp.state,
    avoidState: rp.avoidState,
    leftPwm: rp.leftPwm,
    rightPwm: rp.rightPwm,
    in1: rp.in1,
    in2: rp.in2,
    in3: rp.in3,
    in4: rp.in4,
    hasFault: faults.noCommonGnd || faults.swapLeftPolarity || faults.lowBatteryBrownout,
    hasDelivered: rp.singleDelivered || rp.multiPayloads.some((p) => p.done),
  });
}

/**
 * Builds the WebGL scene and starts the frame loop. Throws when WebGL is not
 * available. Returns a function that stops the loop and frees GPU memory.
 */
export function createStageEngine(opts: StageEngineOptions): () => void {
  const { container, getInputs, getRobot } = opts;
  const renderer = createRenderer(container);
  const dom = renderer.domElement;
  container.replaceChildren(dom);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0a0a0a");
  scene.fog = new THREE.Fog("#0a0a0a", 18, 36);
  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(-0.5, 7.2, 9.6);
  const pipCamera = new THREE.PerspectiveCamera(58, 196 / 128, 0.08, 45);

  const arena = createArena(scene);
  const payloads = createPayloadMeshes(scene);
  const rig = createRobot(scene);
  const obstacleLayer = createObstacleLayer(scene);
  const drawRoutes = createRouteLines(scene);
  const readSonar = createSonar(obstacleLayer.group);
  const project = createProjector(camera, container);
  const orbit = createOrbitState(container);
  const detachControls = attachPointerControls({
    ...opts,
    dom,
    camera,
    orbit,
    obstacles: obstacleLayer.group,
    cylinder: payloads.cylinderGroup,
    robot: rig.robotRoot,
  });

  let frameId = 0;
  let lastFrame = performance.now();
  let lastTelemetry = 0;

  const animate = (now: number) => {
    frameId = requestAnimationFrame(animate);
    const dt = Math.min(MAX_STEP_S, (now - lastFrame) / 1000);
    lastFrame = now;
    const cur = getInputs();
    const rp = getRobot();

    obstacleLayer.sync(cur.obstacles);
    const { cm, obsCm, worldLen } = readSonar(rp, resolveMission(rp, cur).pickPos, cur);
    rp.distanceCm = cm;
    rp.echoUs = cmToEchoUs(cm);
    stepRobot(rp, cur, {
      dt,
      now,
      obsCm,
      setCylinderPos: opts.setCylinderPos,
      onOverload: () => soundEngine.playOverloadReject(),
    });
    playFrameSound(rp, cur);

    updateScene({ arena, payloads, rig }, rp, cur, { now, dt, worldLen });
    drawRoutes(rp, now);
    updateCamera(camera, cur.cameraMode, rp, orbit, container, dt);
    renderViews(renderer, scene, camera, pipCamera, rp, cur, container);

    if (now - lastTelemetry <= TELEMETRY_INTERVAL_MS) return;
    lastTelemetry = now;
    const telemetry = buildTelemetry(rp, cur, now);
    opts.onTelemetry(telemetry);
    opts.onOverlay(buildOverlay(project, rig.partGroups, rp, cur, telemetry));
  };
  frameId = requestAnimationFrame(animate);

  const resize = () => {
    if (container.clientWidth === 0 || container.clientHeight === 0) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    opts.onContextLost();
  };
  dom.addEventListener("webglcontextlost", onContextLost);

  return () => {
    cancelAnimationFrame(frameId);
    soundEngine.silenceMotor();
    resizeObserver.disconnect();
    dom.removeEventListener("webglcontextlost", onContextLost);
    detachControls();
    disposeObject(scene);
    renderer.dispose();
    dom.remove();
  };
}
