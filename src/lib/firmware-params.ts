import { clamp } from "@/lib/sim/units";

export interface FirmwareParams {
  pickDistCm: number;
  obstacleThresholdCm: number;
  gripClosedDeg: number;
  maxLoadKg: number;
  motorPwm: number;
}

/** Limits the patcher enforces before a value reaches the simulation. */
export const FIRMWARE_LIMITS: Record<keyof FirmwareParams, { min: number; max: number }> = {
  pickDistCm: { min: 3, max: 10 },
  obstacleThresholdCm: { min: 12, max: 35 },
  gripClosedDeg: { min: 20, max: 75 },
  maxLoadKg: { min: 5, max: 30 },
  motorPwm: { min: 115, max: 255 },
};

export const DEFAULT_FIRMWARE: FirmwareParams = {
  pickDistCm: 5,
  obstacleThresholdCm: 20,
  gripClosedDeg: 30,
  maxLoadKg: 15,
  motorPwm: 170,
};

/** Forces every value into range; an empty or invalid entry becomes the default. */
export function sanitizeFirmware(draft: FirmwareParams): FirmwareParams {
  const safe = { ...DEFAULT_FIRMWARE };
  for (const key of Object.keys(FIRMWARE_LIMITS) as (keyof FirmwareParams)[]) {
    const { min, max } = FIRMWARE_LIMITS[key];
    if (Number.isFinite(draft[key])) safe[key] = clamp(draft[key], min, max);
  }
  return safe;
}
