# Changelog

All notable changes to **KinetiX** are documented here.

This format is based on [Keep a Changelog](https://keepachangelog.com), and versions have two numbers: `MAJOR.MINOR`, starting at `1.0`.

---

## Unreleased

### ✨ Added
- Privacy, terms, 404 and error pages, and a footer that shows the live status of the site.
- `/api/health`, an OpenAPI description with interactive docs at `/api-docs`, `/llms.txt` and an optional IndexNow key route.
- An error message with a retry button when the browser cannot start WebGL.
- 48 unit tests and 25 browser tests at phone and desktop width, with accessibility checks on every page.
- `ACCESSIBILITY.md` with the known limitations of the 3D stage.

### 🎊 Improved
- Every page has its own title, description and canonical address, so search engines no longer see one page four times.
- Controls work from the keyboard with a visible focus ring, announce their state to screen readers, and use icons in place of emoji.
- Firmware values are limited to their valid range when you flash them.
- Fonts come from the site itself instead of Google's servers.

### 🐛 Fixed
- Angled walls collide and are routed around where you see them. Before, their collision box was turned the wrong way.
- A payload that slips out of the gripper no longer counts as delivered or plays the success sound.
- The nose camera shows the view ahead instead of the back of the sonar board.
- Teleop now updates the H-bridge panel, ignores keys typed into a field, and releases held keys when the window loses focus.
- Deleting a drawn wall and adding a new one can no longer give two walls the same id.
- The flash sound respects the sound switch.

### ♻️ Changed
- Split the 2,831-line 3D stage and the large page files into tested modules under 300 lines.
- Migrated the package manager from `npm` to `pnpm` (`pnpm-lock.yaml`).

### 💀 Removed
- The `SPIN_DELAY_MS` field of the firmware patcher, which never changed the simulation.
- Made-up bus load bars, a fixed firmware size and cost figures without a source.

### 🔒 Security
- Updated `semver` to 7.8.6 to fix a denial-of-service advisory ([GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6)).
- Added baseline HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) to `vercel.json`.
- Added CodeQL SAST (`codeql.yml`), Gitleaks secret scanning (`secret-scan.yml`), and PR dependency review (`dependency-review.yml`) workflows.

### 👆 Dependencies
- Updated minor-and-patch npm packages and GitHub Actions dependencies (`dawidd6/action-send-mail` to `v24`, `renovatebot/github-action` replacing Dependabot).

---

## 1.0 — 2026-10-30

### ✨ Added
- Interactive 3D WebGL Digital Twin stage (`/playground`) simulating the RM-01 autonomous pick-and-place rover with Three.js r187, volumetric 15° ultrasonic sonar raycasting, 3-circle full-body Oriented Bounding Box (OBB) + cylinder collision physics, standoff pre-grasp docking (`1.50` units outside payloads), a `57×31` 2D Occupancy Grid + C-Space A\* Pathfinder with line-of-sight string-pulling and `REVERSE_CLEAR` backup reflexes, and Exploded 3D X-Ray mode.
- **Weight-Aware Pick-and-Place & Overload Rejection (`20KG vs 10KG DEMO`)** — simulates servo stall current (`985 mA`), 3D chassis strain shudder, overload alarm audio, jaw release (`90°`), and automatic A\* rerouting when a payload's mass exceeds `MAX_LOAD_KG` (default `15 kg`).
- Dual-viewport Picture-in-Picture (`NOSE_CAM // POV`) onboard camera, A/B Ghost Fixed-Path Race comparison mode, 3-Object Warehouse Color Sorting mode, Click-to-Draw / Click-to-Remove Maze Builder, and responsive mobile Touch Teleop D-Pad + 2-finger pinch-to-zoom.
- In-Browser C++ Firmware Patcher (`EDIT & FLASH C++`) allowing live modification of `MAX_LOAD_KG`, `PICK_DIST_CM`, `AVOID_DIST_CM`, `GRIP_CLOSED_DEG` (with payload slip physics when `>52°`), `SPIN_DELAY_MS`, and `CRUISE_PWM`.
- Real-time hardware telemetry stack: dual-channel HC-SR04 Time-of-Flight oscilloscope (`TRIG D10 10µs` and `ECHO D11 t µs`), interactive L298N Dual H-Bridge switch matrix ($S_1\text{–}S_4$ with active brake visualization), compressor-boosted multi-channel Web Audio API mechatronic sound synthesizer (3-layer 1:48 DC gearbox whine, `1120 Hz` reverse beeper, active brake screech, `340 ms` SG90 gear zip + clamp thud, servo stall groan, and sonar pings), and a 120-sample rolling Blackbox Strip Chart with `.CSV` and `.JSON` export.
- Hardware & Wiring workbench (`/hardware`) with interactive 6-subsystem datasheets, Star/Bus Common Ground schematic, interactive 4-fault electrical simulator (`Disconnect Common GND`, `Swap IN1↔IN2`, `4.8V Brownout`, `Direct GPIO Overcurrent`), and downloadable production `KinetiX_Autonomous_Pick_Place.ino` Arduino UNO sketch.
- Kinematics & Mathematics specification (`/how-it-works`) covering governing mechatronic equations, L298N & differential drive truth tables, physical sensor constraints vs. v2 upgrades, and architectural design rationale.
- Full Next.js 16 SEO metadata suite (`opengraph-image`, `twitter-image`, `apple-icon`, `icon.svg`, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, and JSON-LD schema).

---

<div align="center">

<h3>Tanish Poddar</h3>

<a href="https://tanisheesh.in"><img src="https://img.shields.io/badge/Website-tanisheesh.in-111111?style=flat-square&logo=googlechrome&logoColor=white" alt="Website"></a>
<a href="https://linkedin.com/in/tanisheesh"><img src="https://img.shields.io/badge/LinkedIn-tanisheesh-0A66C2?style=flat-square" alt="LinkedIn"></a>
<a href="https://github.com/tanisheesh"><img src="https://img.shields.io/badge/GitHub-tanisheesh-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub"></a>
<a href="mailto:hi@tanisheesh.in"><img src="https://img.shields.io/badge/Email-hi%40tanisheesh.in-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Email"></a>

</div>
