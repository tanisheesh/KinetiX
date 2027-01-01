"use client";

import { useState } from "react";
import { ScrollRegion } from "@/components/ui/scroll-region";
import { type FaultType, WIRING_FAULTS } from "@/lib/wiring-faults";
import { WiringSchematic } from "./wiring-schematic";

/** Lets the reader inject a wiring fault and read its electrical effect. */
export function WiringLab() {
  const [activeFault, setActiveFault] = useState<FaultType>("none");
  const faultInfo = WIRING_FAULTS[activeFault];
  return (
    <section className="panel-frame">
      <div className="panel-header">
        <h2>INTERACTIVE WIRING SCHEMATIC &amp; FAULT SIMULATOR</h2>
        <span className={activeFault === "none" ? "text-ok font-bold" : "text-danger font-bold"}>
          {faultInfo.status}
        </span>
      </div>

      {/* Fault Selector Strip */}
      <div className="p-3.5 border-b border-line bg-raised flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="text-muted text-[11px]">INJECT ELECTRICAL FAULT CONDITION:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(WIRING_FAULTS) as FaultType[]).map((fKey) => {
            const f = WIRING_FAULTS[fKey];
            const isSel = activeFault === fKey;
            return (
              <button
                type="button"
                key={fKey}
                aria-pressed={isSel}
                onClick={() => setActiveFault(fKey)}
                className={`px-2.5 py-1.5 border text-[10px] cursor-pointer transition ${
                  isSel
                    ? fKey === "none"
                      ? "bg-ok text-canvas border-ok font-bold"
                      : "bg-danger text-canvas border-danger font-bold"
                    : "bg-canvas text-muted border-line hover:text-ink"
                }`}
              >
                [{f.code}] {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Fault Diagnosis Box */}
      <div
        className={`px-5 py-3.5 border-b border-line font-mono text-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          activeFault === "none" ? "bg-ok-tint" : "bg-danger-tint"
        }`}
      >
        <div className="space-y-1 max-w-4xl">
          <div className="flex items-center gap-2">
            <span className={`font-bold ${activeFault === "none" ? "text-ok" : "text-danger"}`}>
              [{faultInfo.code} {"//"} {faultInfo.domain}]:
            </span>
            <span className="text-ink font-bold">{faultInfo.label}</span>
          </div>
          <p className="text-muted font-sans text-xs leading-relaxed">{faultInfo.diagnosis}</p>
        </div>
        <div className="px-3 py-2 bg-canvas border border-line text-signal text-[11px] shrink-0">
          {faultInfo.electricalEffect}
        </div>
      </div>

      {/* Interactive SVG Schematic */}
      <div className="md:hidden px-4 py-1.5 bg-raised border-b border-line font-mono text-[10px] text-signal text-center">
        ← SWIPE SCHEMATIC HORIZONTALLY TO VIEW ALL PINS →
      </div>
      <ScrollRegion label="Wiring schematic" className="p-3 sm:p-6 bg-canvas">
        <WiringSchematic activeFault={activeFault} />
      </ScrollRegion>
    </section>
  );
}
