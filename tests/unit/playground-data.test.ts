import { describe, expect, it } from "vitest";
import { appendSample, MAX_SAMPLES, type TelemetrySample, toCsv } from "@/lib/blackbox";
import { DEFAULT_FIRMWARE, sanitizeFirmware } from "@/lib/firmware-params";
import { FULL_ARDUINO_SKETCH } from "@/lib/firmware-sketch";
import { HARDWARE_MODULES } from "@/lib/hardware-modules";
import { createObstacle } from "@/lib/sim/obstacle-factory";

const sample = (step: number): TelemetrySample => ({
  ts: "00:00:00.00",
  state: "SEARCH",
  step,
  distanceCm: 42.5,
  echoUs: 2465,
  gripAngle: 90,
  leftPwm: 170,
  motorCurrentMa: 400,
  batteryVoltage: 7.2,
});

describe("blackbox", () => {
  it("keeps only the newest samples, in order", () => {
    let history: TelemetrySample[] = [];
    for (let i = 0; i < MAX_SAMPLES + 5; i++) history = appendSample(history, sample(i));
    expect(history).toHaveLength(MAX_SAMPLES);
    expect(history[0].step).toBe(5);
    expect(history.at(-1)?.step).toBe(MAX_SAMPLES + 4);
  });

  it("writes one CSV row per sample with a value for every column", () => {
    const [header, ...rows] = toCsv([sample(1), sample(2)]).split("\n");
    expect(rows).toHaveLength(2);
    expect(rows[0].split(",")).toHaveLength(header.split(",").length);
    expect(rows[0]).toBe("00:00:00.00,SEARCH,1,42.5,2465,90,170,400,7.2");
  });

  it("writes only the header when there are no samples", () => {
    expect(toCsv([]).split("\n")).toHaveLength(1);
  });
});

describe("sanitizeFirmware", () => {
  it("keeps values inside the limits", () => {
    const params = { ...DEFAULT_FIRMWARE, pickDistCm: 7, motorPwm: 200 };
    expect(sanitizeFirmware(params)).toEqual(params);
  });

  it("clamps values and replaces empty input with the default", () => {
    const safe = sanitizeFirmware({
      pickDistCm: 999,
      obstacleThresholdCm: -4,
      gripClosedDeg: Number.NaN,
      maxLoadKg: 30,
      motorPwm: Number.POSITIVE_INFINITY,
    });
    expect(safe).toEqual({
      pickDistCm: 10,
      obstacleThresholdCm: 12,
      gripClosedDeg: DEFAULT_FIRMWARE.gripClosedDeg,
      maxLoadKg: 30,
      motorPwm: DEFAULT_FIRMWARE.motorPwm,
    });
  });
});

describe("createObstacle", () => {
  it("gives every obstacle its own id, also after one is removed", () => {
    const first = createObstacle([], "crate", { x: 0, z: 0 });
    const second = createObstacle([first], "foam", { x: 1, z: 1 });
    const third = createObstacle([second], "angled", { x: 2, z: 1 });
    expect(new Set([first.id, second.id, third.id]).size).toBe(3);
    expect(third.angle).toBeCloseTo(Math.PI / 4);
  });
});

describe("firmware sketch", () => {
  it.each([
    ["TRIG_PIN", 10],
    ["ECHO_PIN", 11],
    ["ENA_PIN", 5],
    ["IN1_PIN", 7],
    ["IN2_PIN", 8],
    ["ENB_PIN", 6],
    ["IN3_PIN", 4],
    ["IN4_PIN", 2],
    ["SERVO_PIN", 9],
  ])("uses the documented pin for %s", (name, pin) => {
    expect(FULL_ARDUINO_SKETCH).toMatch(new RegExp(`const int ${name}\\s*= ${pin};`));
    expect(JSON.stringify(HARDWARE_MODULES)).toMatch(new RegExp(`D${pin}\\b`));
  });
});
