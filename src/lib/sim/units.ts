/** 1 world unit = 15 cm, so the default 20 cm threshold is 1.33 world units. */
export const WORLD_TO_CM = 15.0;

const SONAR_MIN_CM = 2.0;
const SONAR_MAX_CM = 120.0;
/** HC-SR04 round trip: 58 µs of echo per cm of distance. */
const ECHO_US_PER_CM = 58;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Converts a raycast length to the range the HC-SR04 can report. */
export function worldToSonarCm(world: number): number {
  return clamp(world * WORLD_TO_CM, SONAR_MIN_CM, SONAR_MAX_CM);
}

export function cmToEchoUs(cm: number): number {
  return Math.round(cm * ECHO_US_PER_CM);
}

/** Wraps an angle in radians to [-π, π]. */
export function wrapAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/** The point `distance` units in front of a pose. */
export function pointAhead(
  pose: { x: number; z: number; heading: number },
  distance: number
): { x: number; z: number } {
  return {
    x: pose.x + Math.cos(pose.heading) * distance,
    z: pose.z + Math.sin(pose.heading) * distance,
  };
}

export function roundPoint(p: { x: number; z: number }): { x: number; z: number } {
  return { x: Number(p.x.toFixed(2)), z: Number(p.z.toFixed(2)) };
}
