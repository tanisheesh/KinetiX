"use client";

import { useCallback, useState } from "react";
import { appendSample, type TelemetrySample, toSample } from "@/lib/blackbox";
import type { StageTelemetry } from "@/lib/sim/types";

/** Shown until the 3D stage sends its first frame: motors off, rover at the dock. */
const PARKED: StageTelemetry = {
  x: -6.4,
  z: 0,
  headingDeg: 0,
  state: "SEARCH",
  subStageText: "WAITING FOR THE 3D STAGE",
  stepNum: 1,
  activeCodeLine: 1,
  distanceCm: 0,
  echoUs: 0,
  gripAngle: 90,
  servoPulseMs: 1.5,
  hasCylinder: false,
  leftPwm: 0,
  rightPwm: 0,
  in1: 0,
  in2: 0,
  in3: 0,
  in4: 0,
  motorCurrentMa: 0,
  batteryVoltage: 0,
  sortedCount: 0,
  totalPayloads: 1,
  ghostStatus: "",
  activePayloadWeightKg: 10,
  maxLoadKg: 15,
  isOverloaded: false,
};

/** Latest telemetry frame plus the rolling blackbox buffer. */
export function useTelemetry() {
  const [log, setLog] = useState<{ latest: StageTelemetry; samples: TelemetrySample[] }>({
    latest: PARKED,
    samples: [],
  });
  const record = useCallback((latest: StageTelemetry) => {
    const sample = toSample(latest, new Date());
    setLog((prev) => ({ latest, samples: appendSample(prev.samples, sample) }));
  }, []);
  return { telemetry: log.latest, samples: log.samples, record };
}
