"use client";

import { useEffect, useRef } from "react";
import { Panel } from "@/components/ui/panel";
import { MAX_SAMPLES, type TelemetrySample, toCsv } from "@/lib/blackbox";
import { downloadFile } from "@/lib/download-file";
import { drawStripChart } from "./draw-traces";

interface BlackboxPanelProps {
  samples: TelemetrySample[];
  thresholdCm: number;
}

const FILE_NAME = "kinetix-blackbox-telemetry";

/** Rolling chart of the last samples with CSV and JSON export. */
export function BlackboxPanel({ samples, thresholdCm }: BlackboxPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isEmpty = samples.length < 2;

  useEffect(() => {
    if (canvasRef.current) drawStripChart(canvasRef.current, samples, thresholdCm);
  }, [samples, thresholdCm]);

  const exports = [
    { label: "EXPORT .CSV ↓", ext: "csv", mime: "text/csv", build: () => toCsv(samples) },
    {
      label: "EXPORT .JSON ↓",
      ext: "json",
      mime: "application/json",
      build: () => JSON.stringify(samples, null, 2),
    },
  ];

  return (
    <Panel
      title={`BLACKBOX RECORDER // LAST ${MAX_SAMPLES} SAMPLES`}
      aside={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 unit-case">
          <span className="text-signal">■ SONAR cm</span>
          <span className="text-ok">■ MOTOR mA</span>
          <span className="text-cyan">■ BATTERY V</span>
          {exports.map(({ label, ext, mime, build }) => (
            <button
              key={ext}
              type="button"
              disabled={isEmpty}
              onClick={() => downloadFile(`${FILE_NAME}.${ext}`, build(), mime)}
              className="px-2.5 py-1 border border-line-hi bg-surface-hi text-ink hover:border-signal text-[10px] cursor-pointer disabled:cursor-not-allowed disabled:text-muted"
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className="p-4 bg-canvas relative">
        <canvas
          ref={canvasRef}
          width={1280}
          height={110}
          role="img"
          aria-label="Chart of sonar distance, motor current and battery voltage over time. Export the data to read the values."
          className="w-full h-[110px] bg-well border border-line"
        />
        {isEmpty && (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center font-mono text-xs text-muted">
            No samples yet. Recording starts when the 3D stage runs.
          </p>
        )}
      </div>
    </Panel>
  );
}
