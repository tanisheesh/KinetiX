import { resolveMission } from "./step-robot";
import type { RobotState, SimInputs, StageTelemetry } from "./types";

const IDLE_MA = 35;
const BRAKE_MA = 640;
const SPIN_MA = 790;
const STALL_MA = 985;
const BROWNOUT_MA = 920;

/** Modelled L298N supply current for the current drive state. */
export function estimateMotorCurrentMa(
  rp: RobotState,
  cur: SimInputs,
  weightKg: number,
  now: number
): number {
  if (cur.wiringFaults.lowBatteryBrownout) return BROWNOUT_MA;
  const loadMa = rp.hasCylinder ? Math.round(weightKg * 11) : 0;
  let base = Math.round((rp.leftPwm / 255) * 420) + loadMa;
  if (rp.overloadStraining) base = STALL_MA;
  else if (rp.leftPwm === 0) base = rp.in1 === 1 && rp.in2 === 1 ? BRAKE_MA : IDLE_MA;
  else if (rp.avoidState === "SPIN_90") base = SPIN_MA + loadMa;
  return Math.max(20, base + Math.round(Math.sin(now * 0.02) * 14));
}

/** Modelled 2S pack voltage under load. */
export function estimateBatteryVoltage(currentMa: number, brownout: boolean): number {
  return brownout ? 4.8 : Number((7.4 - (currentMa / 1000) * 0.48).toFixed(2));
}

function countDelivered(rp: RobotState, isQueueMode: boolean): number {
  if (isQueueMode) return rp.multiPayloads.filter((p) => p.done).length;
  return rp.state === "DONE" && !rp.singleRejected ? 1 : 0;
}

function countPayloads(cur: SimInputs): number {
  if (cur.weightDemoEnabled) return 2;
  return cur.multiSortEnabled ? 3 : 1;
}

export function buildTelemetry(rp: RobotState, cur: SimInputs, now: number): StageTelemetry {
  const { isQueueMode, weightKg } = resolveMission(rp, cur);
  const motorCurrentMa = estimateMotorCurrentMa(rp, cur, weightKg, now);
  return {
    x: rp.x,
    z: rp.z,
    headingDeg: Math.round(((-rp.heading * 180) / Math.PI + 360) % 360),
    state: rp.state,
    subStageText: rp.subStageText,
    stepNum: rp.stepNum,
    activeCodeLine: rp.activeCodeLine,
    distanceCm: Number(rp.distanceCm.toFixed(1)),
    echoUs: rp.echoUs,
    gripAngle: Math.round(rp.gripAngle),
    servoPulseMs: Number((1.0 + (rp.gripAngle / 180) * 1.0).toFixed(2)),
    hasCylinder: rp.hasCylinder,
    leftPwm: rp.leftPwm,
    rightPwm: rp.rightPwm,
    in1: rp.in1,
    in2: rp.in2,
    in3: rp.in3,
    in4: rp.in4,
    motorCurrentMa,
    batteryVoltage: estimateBatteryVoltage(motorCurrentMa, cur.wiringFaults.lowBatteryBrownout),
    sortedCount: countDelivered(rp, isQueueMode),
    totalPayloads: countPayloads(cur),
    ghostStatus: rp.ghostStatus,
    activePayloadWeightKg: weightKg,
    maxLoadKg: cur.maxLoadKg,
    isOverloaded: rp.overloadStraining || rp.singleRejected,
  };
}
