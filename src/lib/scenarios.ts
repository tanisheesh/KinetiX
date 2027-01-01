import type { ArenaObstacle } from "./kinetix-data";

export interface PresetScenario {
  id: string;
  code: string;
  name: string;
  description: string;
  cylinderPos: { x: number; z: number };
  targetPos: { x: number; z: number };
  obstacles: ArenaObstacle[];
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: "standard",
    code: "SCEN_01",
    name: "CLASSIC OBSTACLE BYPASS",
    description:
      "Acquire the hollow cylinder in the Pick Zone (d ≤ 5 cm), detect the central obstacle at d ≤ 20 cm, execute an orthogonal 90° spin-in-place bypass, and deposit at the Target Zone.",
    cylinderPos: { x: -3.2, z: 0.0 },
    targetPos: { x: 5.2, z: 0.0 },
    obstacles: [
      {
        id: "obs-1",
        x: 1.0,
        z: 0.0,
        w: 1.25,
        d: 1.4,
        h: 1.1,
        type: "crate",
        label: "OBSTACLE_01",
        angle: 0,
      },
    ],
  },
  {
    id: "slalom",
    code: "SCEN_02",
    name: "MULTI-CRATE WAREHOUSE CORRIDOR",
    description:
      "Staggered dual-obstacle industrial corridor requiring sequential 40 kHz time-of-flight detections and multi-point differential steering corrections.",
    cylinderPos: { x: -3.5, z: -0.4 },
    targetPos: { x: 5.3, z: 0.5 },
    obstacles: [
      {
        id: "obs-a",
        x: 0.2,
        z: -0.45,
        w: 1.2,
        d: 1.35,
        h: 1.1,
        type: "crate",
        label: "CRATE_ALPHA",
        angle: 0,
      },
      {
        id: "obs-b",
        x: 2.7,
        z: 0.95,
        w: 1.2,
        d: 1.35,
        h: 1.1,
        type: "crate",
        label: "CRATE_BETA",
        angle: 0,
      },
    ],
  },
  {
    id: "acoustic_stress",
    code: "SCEN_03",
    name: "ACOUSTIC LIMITATIONS STRESS-TEST",
    description:
      "Evaluates HC-SR04 physical failure modes: a 45° angled specular wall that deflects 40 kHz echoes and an acoustic foam block that absorbs sound unless YOLOv8 Vision is enabled.",
    cylinderPos: { x: -3.2, z: 0.0 },
    targetPos: { x: 5.2, z: 0.0 },
    obstacles: [
      {
        id: "obs-angled",
        x: 0.6,
        z: 0.1,
        w: 1.35,
        d: 0.5,
        h: 1.1,
        type: "angled",
        label: "45° DEFLECTOR",
        angle: Math.PI / 4,
      },
      {
        id: "obs-foam",
        x: 2.8,
        z: -1.0,
        w: 1.2,
        d: 1.2,
        h: 1.0,
        type: "foam",
        label: "FOAM ABSORBER",
        angle: 0,
      },
    ],
  },
];
