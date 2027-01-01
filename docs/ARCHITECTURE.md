# KinetiX — Architecture

---

## 1. Stack & Runtime Versions

| Layer | Technology & Exact Version | Runtime / Region / Notes |
|---|---|---|
| Framework | Next.js `16.4.5` (App Router, Turbopack) · TypeScript `7.0.2` | Node `22.x` · `pnpm` (`lockfileVersion 9.0`) · Vercel, static pages plus 2 small functions |
| UI & Styling | React `19.3.1` · Tailwind CSS `4.3.4` (`@tailwindcss/postcss`) | Industrial Brutalist CSS var tokens mapped to Tailwind colors (`src/app/globals.css`), fonts through `next/font` |
| 3D Graphics | Three.js `0.187.0` (`r187`) | `WebGLRenderer`, Scissor Dual-Viewport, `Raycaster`, `PCFShadowMap` (`2048×2048`) |
| Audio & Telemetry | Browser Web Audio API · HTML5 2D Canvas | `DynamicsCompressorNode` + 3-layer synth · Oscilloscope & 120-sample strip chart |
| Embedded Firmware | Arduino C/C++ (`Servo.h`, `pulseIn`, Hardware PWM) | ATmega328P (`16 MHz`, `5 V` logic, `9600` baud, up to `25 Hz` loop) |
| Testing | Vitest (`tests/unit`) · Playwright + axe-core (`tests/e2e`) · Biome | Run by `ci.yml` on every push and PR |
| Hosting & Security | Vercel (`kinetix`) · GitHub Actions | `vercel.json` HTTP security headers · CI, CodeQL, Gitleaks, Dependency Review, Renovate |

---

## 2. System Topology & Components

```mermaid
flowchart LR
  User[Browser] --> Pages[src/app server pages]
  Pages --> Work[PlaygroundWorkbench]
  Work --> State[use-playground settings]
  State -->|SimInputs| Engine[stage/create-stage-engine frame loop]
  Engine --> Sonar[sonar-raycast 5 rays]
  Engine --> Sim[lib/sim stepRobot: FSM, A*, collisions]
  Engine --> View[update-scene + stage-camera, one WebGL canvas]
  Engine --> Sound[lib/sound-engine]
  Engine -->|about 15 Hz StageTelemetry| Panels[Scope, H-bridge, code trace, blackbox]
  Pages --> Data[lib data files and firmware sketch]
  User --> Health["GET /api/health"]
```

```text
src/
  app/                       Thin server pages with their own metadata
    page.tsx, playground/, hardware/, how-it-works/, privacy/, terms/
    not-found.tsx, error.tsx
    api/health, api/openapi.json, api-docs, llms.txt, indexnow-key.txt
    sitemap.ts, robots.ts, manifest.ts, opengraph-image.tsx, apple-icon.tsx, icon.svg
  components/
    ui/                      Panel, ToggleButton, ScrollRegion, MessagePage, LegalPage, KinetiXLogo
    features/
      kinetix-stage-3d.tsx   React wrapper of the 3D stage, with a WebGL error state
      stage/                 Three.js scene: arena, rover, payloads, sonar, cameras, pointer controls
      playground/            Workbench panels and canvas drawing
      hardware/, landing/, theory/   Sections of the content pages
      site-navbar.tsx, site-footer.tsx, sketch-actions.tsx
  hooks/                     use-playground, use-teleop-keys, use-telemetry, use-sound, use-health, use-copy
  lib/
    sim/                     Pure simulation: types, units, geometry, A*, navigation, FSM, collisions, telemetry
    kinetix-data.ts          FSM stages and the 12 steps
    hardware-modules.ts, wiring-faults.ts, scenarios.ts, control-theory.ts
    firmware-sketch.ts, firmware-params.ts
    sound-engine.ts, sound-effects.ts, motor-synth.ts
    blackbox.ts, download-file.ts, site.ts
tests/
  unit/                      Vitest: planner, geometry, whole missions, data helpers
  e2e/                       Playwright: every page, accessibility, simulator controls
```

### `lib/sim/` (simulation core)
`stepRobot(rp, inputs, context)` advances one `RobotState` by one frame: wiring faults, teleop or mission state machine, navigation, then collisions. It imports neither React nor Three.js, so unit tests run whole missions without a browser.

### `features/stage/` (Three.js layer)
Loaded only in the browser through `next/dynamic` with `ssr: false`. `createStageEngine` owns one renderer, one scene and the frame loop. It returns a cleanup function that stops the loop, removes listeners and frees GPU memory. It throws when WebGL is missing, and the React wrapper then shows a retry button.

### `features/playground/` (workbench)
`usePlayground` holds every setting in one object and passes it to the stage as `SimInputs`. `useTelemetry` keeps the latest frame and the last 120 samples. Panels only read these values.

---

## 3. End-to-End Execution & Telemetry Flow

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant UI as PlaygroundWorkbench (React)
  participant Sim as Stage engine (frame loop)
  participant Plan as 57x31 C-Space A*
  participant Audio as sound-engine (Web Audio)
  participant GPU as WebGLRenderer (Main + PiP)

  U->>UI: Drag crate / Draw wall / Flash C++ constants
  UI->>Sim: New SimInputs (thresholds, faults, obstacles)
  loop requestAnimationFrame (dt <= 50 ms)
    Sim->>Sim: Cast 5-ray 15 deg sonar fan -> cm, echoUs = round(cm * 58)
    Sim->>Plan: Check lastPlanSig (replan only on obstacle/goal/state delta)
    Plan-->>Sim: Smoothed waypoints (radii [1.35, 1.15, 0.96] + LoS 0.95*r)
    Sim->>Sim: Step Faults / Teleop / 5-State DFA + 3-Circle OBB Collision
    Sim->>Audio: updateTelemetrySound(PWM, IN1..IN4, gripAngle, distanceCm)
    Sim->>GPU: Render full canvas (camera) + clearDepth scissor PiP (pipCamera)
  end
  Sim-->>UI: Throttled > 65 ms (~15 Hz) StageTelemetry snapshot
  UI-->>U: Redraw Oscilloscope, S1-S4 SVG, 120-Sample Strip Chart & C++ Line
```

---

## 4. Client State & Telemetry Data Model

KinetiX uses **zero SQL/NoSQL persistence** — all domain entities live in ephemeral React state and `useRef` buffers during a browser session.

```mermaid
classDiagram
  class StageTelemetry {
    +RobotFsmState state
    +number stepNum
    +number distanceCm
    +number echoUs
    +number gripAngle
    +number motorCurrentMa
    +number batteryVoltage
    +number activePayloadWeightKg
    +number maxLoadKg
    +boolean isOverloaded
  }
  class ArenaObstacle {
    +string id
    +number x
    +number z
    +number w
    +number d
    +number h
    +string type
    +number angle
  }
  class QueuePayloadItem {
    +number id
    +string label
    +number weightKg
    +number curX
    +number curZ
    +number targetX
    +number targetZ
    +boolean done
    +boolean rejected
  }
  class WiringFaultConfig {
    +boolean noCommonGnd
    +boolean swapLeftPolarity
    +boolean lowBatteryBrownout
  }
  StageTelemetry --> WiringFaultConfig : reacts to
  StageTelemetry --> QueuePayloadItem : tracks active payload
  StageTelemetry --> ArenaObstacle : raycasts against
```

| Type / Structure | Key Fields | Location | Purpose |
|---|---|---|---|
| `StageTelemetry` | `x, z, headingDeg, state, stepNum, distanceCm, echoUs, in1..in4, leftPwm, rightPwm, motorCurrentMa, batteryVoltage, activePayloadWeightKg, maxLoadKg, isOverloaded` | `src/lib/sim/types.ts` | 15 Hz telemetry payload pushed to UI & blackbox ring |
| `ArenaObstacle` | `id, x, z, w, d, h, type ("crate" \| "angled" \| "foam"), label, angle` | `src/lib/kinetix-data.ts` | Dynamic crates, 45° deflectors, foam blocks, and user-drawn maze walls |
| `QueuePayloadItem` | `id, label, color, weightKg, startX/Z, curX/Z, targetX/Z, done, rejected` | `src/lib/sim/types.ts` | Multi-object queue for `20KG vs 10KG DEMO` (`2` items) and `3-OBJECT SORT` (`3` items) |
| `TelemetrySample` | `ts, state, step, distanceCm, echoUs, gripAngle, leftPwm, motorCurrentMa, batteryVoltage` | `src/lib/blackbox.ts` | `120`-entry ring buffer feeding Strip Chart + `.CSV`/`.JSON` download |

---

## 5. Caching, State Synchronization & Concurrency Control

- **Frame loop vs. React:** `RobotState` lives in a ref and changes at the display rate (`dt <= 0.05s`) without React rendering. Telemetry and overlay state update only when `now - lastTelemetry > 65 ms` (~15 Hz).
- **Signature-Gated A\* Replanning:** `navigateToGoal` stores `lastPlanSig`, built from state, goal and obstacles. A\* runs **only** when one of them changes or after a `REVERSE_CLEAR` recovery, so the rover does not restart its route in the middle of a turn.
- **Audio:** Browsers block sound until the first click or key press. `useSound` waits for it once, and the stage silences the motor when it unmounts.
- **Health status:** The footer asks `/api/health` once per page load, never from a cache. No answer within 5 seconds counts as degraded.

---

## 6b. WebGL Digital Twin, C-Space A\* & Firmware Telemetry Pipeline

### Ultrasonic Raycaster (`stage/sonar-raycast.ts`)
- Emits `5` rays across `±7.5°` (`15°` total cone) from `frontOffset` (`+1.66` world units carrying payload, `+1.02` unloaded), with `WORLD_TO_CM = 15.0`, `near = 0.05`, `far = 10.0`.
- When both `yoloEnabled` and `slamEnabled` are `false`, `"foam"` obstacles attenuate range by `1.85×` and `"angled"` walls deflect echo by `1.45×`; enabling `YOLO HUD` or `360° SLAM` restores exact geometric range.
- Computes round-trip microseconds via `echoUs = Math.round(cm * 58)` clamped to `2.0–120.0 cm`.

### `57 × 31` C-Space A\* Pathfinder & 3-Circle OBB Collision (`lib/sim/astar.ts`, `collisions.ts`)
- Discretizes `X ∈ [-7.25, 6.75]`, `Z ∈ [-3.75, 3.75]` at `GRID_CELL = 0.25` (`57 × 31 = 1,767` cells).
- Attempts A\* across adaptive C-Space inflation radii `[1.35, 1.15, 0.96]`, applying a soft proximity cost halo (`+4.5` normalized within `radius + 0.75`), wall margin penalty (`|z| > 2.85`), outward-only escape constraint (`obsDist > curObsDist + 0.01`), and line-of-sight string-pulling at `0.95 × radius`.
- Enforces 3-circle OBB capsule collision against obstacles (`offsets [-0.42, +0.15, +0.72]`, `radii [0.74, 0.78, 0.72]`) and 3 floor-cylinder disks (`offsets [-0.42, +0.10, +0.55]`, `minDist [0.92, 0.95, 0.85]`).

### Web Audio Synthesizer (`sound-engine.ts`, `motor-synth.ts`, `sound-effects.ts`)
- Master `DynamicsCompressorNode` (`threshold -18 dB`, `knee 10`, `ratio 4:1`, `attack 3 ms`, `release 150 ms`) + `1.45×` makeup gain driving:
  - **Continuous Drive:** Sawtooth armature (`145–280 Hz`), `2×` square spur gearbox mesh, `4×` triangle PWM carrier, `18–40 Hz` LFO, and `1250–2100 Hz` lowpass filter.
  - **Events:** `1120 Hz` square reverse beeper (`330 ms` interval), `420 → 95 Hz` active brake screech, `340 ms` FM SG90 servo whir + clamp thud, `195 → 115 Hz` stall groan + 3-tone overload alarm (`740 / 523.25 / 370 Hz`), and `165–640 ms` adaptive sonar pings.

### Embedded ATmega328P C/C++ Firmware (`FULL_ARDUINO_SKETCH`)
- **Pin Map:** `D10` (`TRIG_PIN`), `D11` (`ECHO_PIN`), `D5` (`ENA_PIN`), `D7`/`D8` (`IN1`/`IN2`), `D6` (`ENB_PIN`), `D4`/`D2` (`IN3`/`IN4`), `D9` (`SERVO_PIN`, `50 Hz`).
- **Loop Timing:** `40 ms` delay (at most `25 Hz`; waiting for an echo adds up to `30 ms`), `30,000 µs` (`30 ms`) `pulseIn` timeout (`400.0 cm` clear fallback), `CRUISE_PWM = 170`, `CREEP_PWM = 115`, `SPIN_PWM = 190`, `TARGET_REACH_MS = 8000`.

---

## 7. Application Routes & Static Endpoints

Pages are prerendered at build time. The only server code is a health check and an optional key route; neither takes input.

| Method | Route | Rendering | Purpose |
|---|---|---|---|
| `GET` | `/` | Static Prerender | Specification overview, 5-state DFA, 12-step matrix, BOM summary, qualitative comparison |
| `GET` | `/playground` | Static Prerender + Client WebGL (`ssr: false`) | 3D Digital Twin stage, C++ patcher, oscilloscope, H-bridge SVG & blackbox |
| `GET` | `/hardware` | Static Prerender | 6-subsystem interactive datasheets, 4-fault Common Ground lab & `.ino` download |
| `GET` | `/how-it-works` | Static Prerender | 5 governing equations, L298N + differential drive truth tables & v2 roadmap |
| `GET` | `/privacy`, `/terms` | Static Prerender | Legal pages |
| `GET` | `/api/health` | Dynamic, `no-store` | `{ status, service, uptimeSeconds, timestamp, checks }` |
| `GET` | `/api/openapi.json`, `/api-docs` | Static | OpenAPI 3.1 description and its interactive viewer (Scalar, pinned with a hash) |
| `GET` | `/llms.txt` | Static | Page index for AI search |
| `GET` | `/indexnow-key.txt` | Dynamic | Ownership key from `INDEXNOW_KEY`, or `404` |
| `GET` | `/opengraph-image`, `/twitter-image`, `/apple-icon`, `/icon.svg` | Build-time Image/Static | `1200×630` social preview, `180×180` Apple icon, vector favicon |
| `GET` | `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | Metadata Route | Crawler indexing & PWA manifest |

---

## 8. Security Controls

- **Small Attack Surface:** No database, cookies, accounts or request bodies exist; `.CSV`/`.JSON` and `.INO` exports are synthesized purely in client memory via `Blob` URLs.
- **Secrets & Environment Hygiene:** `.env*` files are gitignored (`.env*`, except `.env.example`); `.env.example` lists `NEXT_PUBLIC_SITE_URL` and `INDEXNOW_KEY` with empty values.
- **HTTP Response Headers (`vercel.json`):** Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` on `/(.*)`.
- **Third-Party Script:** Only `/api-docs` loads one, from jsDelivr. The version is fixed and the browser checks its `integrity` hash.
- **Supply-Chain & SAST Automation:** `.github/workflows/` enforces `ci.yml`, `codeql.yml` (`security-extended,security-and-quality`), `dependency-review.yml` (blocks high/critical CVEs), `secret-scan.yml` (Gitleaks), and weekly `renovate.yml` updates.

---

## 9. Error Handling, Reliability & Observability

| Failure Mode | System Behavior | User Feedback |
|---|---|---|
| Overweight payload (`weightKg > maxLoadKg`) | `985 mA` stall current spike, `0.90s` strain shudder, `90°` release, `0.65s` reverse, reroute | Red `[OVERWEIGHT]` badge + status readout |
| Obstacle contact / dynamic maze edit | 3-circle OBB capsule resolves overlap, sets `REVERSE_CLEAR` (`0.48s`), invalidates `lastPlanSig` | `BUMPER CLEARANCE REFLEX` + replanned `#00e676` route |
| Sealed corridor (`pathBlocked = true`) | Halts `PWM = 0` cleanly without infinite loop | `NO VALID PATH // CORRIDOR 100% SEALED BY WALLS` |
| Weak gripper angle (`GRIP_CLOSED_DEG > 52°`) | Payload drops at world coordinates after `0.8s` of carry | `PAYLOAD SLIP FAULT` + `DONE` state |
| WebGL missing or context lost | The frame loop stops and GPU resources are released | Error panel with a retry button |
| Invalid firmware value | `sanitizeFirmware` clamps it or uses the default | The field and the `APPLIED` line show the value in use |
| Page crash or unknown address | `error.tsx` / `not-found.tsx` with HTTP `404` | Message with links back |
| Window resize / mobile portrait orientation | Updates `camera.aspect` + projection matrix; portrait radius `14.8` vs landscape `10.8`; compact PiP `132×88 px` | Smooth resize; PiP cleanly omitted at `<= 320 px` width |

---

## 10. Performance Budgets & Scale Ceilings

| Parameter / Limit | Current Configured Value | What Breaks at 10x / 100x Load | Next Scaling Step |
|---|---|---|---|
| A\* grid search open list | `57 × 31 = 1,767` cells using linear array scan (median `1.7–2.2 ms` per replan for the preset scenarios, measured on a desktop CPU) | At `10x` finer grid (`17K+` cells) or `100x` per-frame replanning, the search no longer fits in a `16.6 ms` frame | Replace `openList` linear min-search with a binary min-heap (`O(log N)`) + Jump Point Search |
| Three.js obstacle meshes | Unbatched `THREE.Group` per obstacle (`1–20` crates/walls) | `100x` (`1,000+` walls) raises draw calls & `PCFShadowMap` (`2048×2048`) pass cost | Use `THREE.InstancedMesh` for walls and spatial hashing before OBB/raycast checks |
| WebGL DPR & dual-viewport pass | `devicePixelRatio <= 2` + 2 scissor passes (`camera` + `pipCamera`) | High-DPI 4K/5K monitors with extra overlays double fill-rate load | Expose quality toggle (`DPR = 1` / `shadows off`) for low-power devices |
| Telemetry & path ring buffers | `120` strip-chart samples · `350` trail pts · `120` plan pts | Unbounded arrays over hour-long sessions would leak memory | Fixed-capacity ring caps already bounded (`O(1)` memory footprint) |

---

## 11. Explicit Scope Cuts

- **Server-Side Physics Streaming** — Excluded to guarantee zero-jitter 60 Hz browser kinematics without WebRTC/GPU container cost.
- **Persistent User Accounts / Cloud Storage** — Excluded so evaluators test `/playground` and export `.ino` sketches immediately.

---

<div align="center">

<h3>Tanish Poddar</h3>

<a href="https://tanisheesh.in"><img src="https://img.shields.io/badge/Website-tanisheesh.in-111111?style=flat-square&logo=googlechrome&logoColor=white" alt="Website"></a>
<a href="https://linkedin.com/in/tanisheesh"><img src="https://img.shields.io/badge/LinkedIn-tanisheesh-0A66C2?style=flat-square" alt="LinkedIn"></a>
<a href="https://github.com/tanisheesh"><img src="https://img.shields.io/badge/GitHub-tanisheesh-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub"></a>
<a href="mailto:hi@tanisheesh.in"><img src="https://img.shields.io/badge/Email-hi%40tanisheesh.in-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Email"></a>

</div>
