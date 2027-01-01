"use client";

import { useEffect, useRef } from "react";
import { Panel } from "@/components/ui/panel";
import { drawSonarScope } from "./draw-traces";

interface SonarScopeProps {
  distanceCm: number;
  echoUs: number;
  thresholdCm: number;
}

/** HC-SR04 trigger and echo waveform with the distance formula. */
export function SonarScope({ distanceCm, echoUs, thresholdCm }: SonarScopeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current) drawSonarScope(canvasRef.current, { distanceCm, echoUs, thresholdCm });
  }, [distanceCm, echoUs, thresholdCm]);

  const readouts = [
    { label: "ECHO TIME (t)", value: `${echoUs} µs`, tone: "text-signal" },
    { label: "FORMULA", value: "t ÷ 58", tone: "text-ink" },
    { label: "DISTANCE (d)", value: `${distanceCm} cm`, tone: "text-ok" },
  ];
  return (
    <Panel
      title="HC-SR04 // ECHO OSCILLOSCOPE"
      aside={
        <span
          className={`font-bold tabular-nums unit-case ${distanceCm <= thresholdCm ? "text-danger" : "text-ok"}`}
        >
          d = {distanceCm} cm
        </span>
      }
    >
      <div className="p-3.5 space-y-3 font-mono text-xs">
        <canvas
          ref={canvasRef}
          width={360}
          height={72}
          role="img"
          aria-label="Sonar trigger and echo waveform. The values are listed below."
          className="w-full h-[72px] bg-canvas border border-line"
        />
        <dl className="grid grid-cols-3 gap-1.5 text-center text-[11px] tabular-nums">
          {readouts.map(({ label, value, tone }) => (
            <div key={label} className="border border-line bg-well p-2">
              <dt className="text-[9px] text-muted">{label}</dt>
              <dd className={`font-bold ${tone}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}
