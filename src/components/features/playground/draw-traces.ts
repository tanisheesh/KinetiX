import { MAX_SAMPLES, type TelemetrySample } from "@/lib/blackbox";
import { clamp } from "@/lib/sim/units";

const AMBER = "#ffb300";
const GREEN = "#00e676";
const RED = "#ff2a2a";
const CYAN = "#00e5ff";
const GRID = "#1c1c1a";
const MAX_CM = 120;

function strokePath(ctx: CanvasRenderingContext2D, color: string, points: [number, number][]) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

/** Clears the canvas, draws the grid and returns its context and size. */
function startFrame(canvas: HTMLCanvasElement, stepX: number, stepY: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += stepX)
    strokePath(ctx, GRID, [
      [x, 0],
      [x, h],
    ]);
  for (let y = 0; y < h; y += stepY)
    strokePath(ctx, GRID, [
      [0, y],
      [w, y],
    ]);
  return { ctx, w, h };
}

interface SonarReading {
  distanceCm: number;
  echoUs: number;
  thresholdCm: number;
}

/** Draws the 10 µs trigger pulse above an echo pulse scaled to the distance. */
export function drawSonarScope(canvas: HTMLCanvasElement, reading: SonarReading): void {
  const frame = startFrame(canvas, 24, 18);
  if (!frame) return;
  const { ctx, w } = frame;
  ctx.font = `10px ${getComputedStyle(canvas).fontFamily}`;
  ctx.lineWidth = 2;
  strokePath(ctx, AMBER, [
    [6, 26],
    [24, 26],
    [24, 8],
    [40, 8],
    [40, 26],
    [w - 6, 26],
  ]);
  ctx.fillStyle = AMBER;
  ctx.fillText("CH1: TRIG (D10) 10µs", 48, 20);

  const isClose = reading.distanceCm <= reading.thresholdCm;
  const color = isClose ? RED : GREEN;
  const echo = clamp((reading.distanceCm / MAX_CM) * (w - 80), 14, w - 80);
  strokePath(ctx, color, [
    [6, 62],
    [48, 62],
    [48, 40],
    [48 + echo, 40],
    [48 + echo, 62],
    [w - 6, 62],
  ]);
  ctx.fillStyle = isClose ? "rgba(255, 42, 42, 0.2)" : "rgba(0, 230, 118, 0.16)";
  ctx.fillRect(48, 40, echo, 22);
  ctx.fillStyle = color;
  ctx.fillText(`CH2: ECHO (D11) t = ${reading.echoUs} µs`, 54, 55);
}

const TRACES: { read: (s: TelemetrySample) => number; max: number; color: string }[] = [
  { read: (s) => s.distanceCm, max: MAX_CM, color: AMBER },
  { read: (s) => s.motorCurrentMa, max: 1000, color: GREEN },
  { read: (s) => s.batteryVoltage, max: 9, color: CYAN },
];

/** Draws distance, motor current and battery voltage with the avoid threshold. */
export function drawStripChart(
  canvas: HTMLCanvasElement,
  samples: readonly TelemetrySample[],
  thresholdCm: number
): void {
  const frame = startFrame(canvas, 40, 28);
  if (!frame) return;
  const { ctx, w, h } = frame;
  const toY = (ratio: number) => h - clamp(ratio, 0, 1) * (h - 16) - 8;

  ctx.setLineDash([4, 4]);
  const thresholdY = toY(thresholdCm / MAX_CM);
  strokePath(ctx, "rgba(255, 42, 42, 0.45)", [
    [0, thresholdY],
    [w, thresholdY],
  ]);
  ctx.setLineDash([]);

  ctx.lineWidth = 2;
  for (const { read, max, color } of TRACES) {
    strokePath(
      ctx,
      color,
      samples.map((s, i) => [(i / (MAX_SAMPLES - 1)) * w, toY(read(s) / max)])
    );
  }
}
