import type { StageTelemetry } from "@/lib/sim/types";

export const MAX_SAMPLES = 120;

export interface TelemetrySample {
  ts: string;
  state: string;
  step: number;
  distanceCm: number;
  echoUs: number;
  gripAngle: number;
  leftPwm: number;
  motorCurrentMa: number;
  batteryVoltage: number;
}

const CSV_HEADER =
  "timestamp,state,step,distance_cm,echo_us,grip_angle_deg,pwm,motor_current_ma,battery_v";

export function toSample(t: StageTelemetry, at: Date): TelemetrySample {
  return {
    ts: at.toISOString().slice(11, 22),
    state: t.state,
    step: t.stepNum,
    distanceCm: t.distanceCm,
    echoUs: t.echoUs,
    gripAngle: t.gripAngle,
    leftPwm: t.leftPwm,
    motorCurrentMa: t.motorCurrentMa,
    batteryVoltage: t.batteryVoltage,
  };
}

/** Appends a sample and keeps only the newest MAX_SAMPLES. */
export function appendSample(
  history: readonly TelemetrySample[],
  sample: TelemetrySample
): TelemetrySample[] {
  return [...history.slice(-(MAX_SAMPLES - 1)), sample];
}

export function toCsv(samples: readonly TelemetrySample[]): string {
  const rows = samples.map((s) =>
    [
      s.ts,
      s.state,
      s.step,
      s.distanceCm,
      s.echoUs,
      s.gripAngle,
      s.leftPwm,
      s.motorCurrentMa,
      s.batteryVoltage,
    ].join(",")
  );
  return [CSV_HEADER, ...rows].join("\n");
}
