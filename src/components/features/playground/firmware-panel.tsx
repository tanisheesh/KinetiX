"use client";

import { useState } from "react";
import { ScrollRegion } from "@/components/ui/scroll-region";
import { ToggleButton } from "@/components/ui/toggle-button";
import type { FirmwareParams } from "@/lib/firmware-params";
import { STATE_MACHINE_CODE } from "@/lib/firmware-sketch";
import type { StageTelemetry } from "@/lib/sim/types";
import { FirmwarePatcher } from "./firmware-patcher";

interface FirmwarePanelProps {
  telemetry: StageTelemetry;
  onFlash: (params: FirmwareParams) => void;
}

/** Live line trace of the control loop, or the editor for its constants. */
export function FirmwarePanel({ telemetry, onFlash }: FirmwarePanelProps) {
  const [tab, setTab] = useState<"trace" | "patch">("trace");
  return (
    <section className="panel-frame" aria-label="Firmware">
      <div className="panel-header">
        <div className="flex items-center gap-1">
          <ToggleButton active={tab === "trace"} onClick={() => setTab("trace")}>
            LIVE C++ TRACE
          </ToggleButton>
          <ToggleButton active={tab === "patch"} tone="ok" onClick={() => setTab("patch")}>
            EDIT &amp; FLASH
          </ToggleButton>
        </div>
        <span className="text-cyan font-bold tabular-nums unit-case">
          D9: {telemetry.gripAngle}° ({telemetry.servoPulseMs}ms)
        </span>
      </div>
      <div hidden={tab !== "trace"}>
        <CodeTrace activeLine={telemetry.activeCodeLine} />
        <p className="px-4 py-2 border-t border-line font-mono text-[10px] text-muted">
          Simplified loop. The load check (line 7) exists only in the simulator: the real build has
          no load sensor.
        </p>
      </div>
      <div hidden={tab !== "patch"}>
        <FirmwarePatcher onFlash={onFlash} />
      </div>
    </section>
  );
}

function CodeTrace({ activeLine }: { activeLine: number }) {
  return (
    <ScrollRegion
      label="Control loop source"
      className="p-3 bg-canvas font-mono text-[10.5px] space-y-0.5"
    >
      {STATE_MACHINE_CODE.map(({ line, code }) => (
        <div
          key={line}
          className={`px-1.5 py-0.5 flex items-center gap-2 w-max min-w-full ${
            line === activeLine ? "bg-signal text-canvas font-bold" : "text-muted"
          }`}
        >
          <span className="w-4 text-right">{line}</span>
          <span className="whitespace-pre">{code}</span>
        </div>
      ))}
    </ScrollRegion>
  );
}
