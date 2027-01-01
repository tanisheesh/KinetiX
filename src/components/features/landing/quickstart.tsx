"use client";

import Link from "next/link";
import { useState } from "react";
import { SketchActions } from "@/components/features/sketch-actions";
import { ScrollRegion } from "@/components/ui/scroll-region";

const QUICKSTART_TABS = {
  sketch: {
    label: "ARDUINO UNO .INO",
    code: `// Flash directly to Arduino UNO R3 (ATmega328P @ 16 MHz) via Arduino IDE
// HC-SR04: D10 (Trig), D11 (Echo) | L298N: D5/D7/D8 & D6/D4/D2 | SG90: D9
#include <Servo.h>

float readDistanceCm() {
  digitalWrite(10, LOW);  delayMicroseconds(2);
  digitalWrite(10, HIGH); delayMicroseconds(10); // 10 µs trigger pulse
  digitalWrite(10, LOW);
  long t_us = pulseIn(11, HIGH, 30000);          // 40 kHz echo duration
  return (t_us == 0) ? 400.0 : (float)t_us / 58.0;
}`,
  },
  pinout: {
    label: "HARDWARE PIN MAP",
    code: `# KINETIX HARDWARE INTERCONNECT & COMMON GROUND TOPOLOGY
HC-SR04 SONAR    ->  VCC: 5V   | Trig: D10   | Echo: D11   | GND: Common GND
L298N CHANNEL A  ->  ENA: D5~  | IN1:  D7    | IN2:  D8    | OUT1/2: Left Motors
L298N CHANNEL B  ->  ENB: D6~  | IN3:  D4    | IN4:  D2    | OUT3/4: Right Motors
SG90 GRIPPER     ->  SIG: D9~  | VCC:  5V    | GND:  Common GND (50Hz: 90°=1.5ms, 30°=1.17ms)
POWER BUS        ->  2x18650 (7.4V) (+) -> L298N 12V | Battery (-) -> Unified GND Bus`,
  },
  webapp: {
    label: "3D DIGITAL TWIN",
    code: `# Run the KinetiX 3D WebGL Digital Twin & Telemetry Workbench locally
git clone https://github.com/tanisheesh/KinetiX.git
cd KinetiX
pnpm install
pnpm dev

# Open http://localhost:3000 -> /playground (3D Stage) or /hardware (Pinout)`,
  },
};

/** Tabbed snippets with the full sketch download. */
export function Quickstart() {
  const [activeTab, setActiveTab] = useState<keyof typeof QUICKSTART_TABS>("sketch");
  return (
    <div className="lg:col-span-6 bg-well flex flex-col justify-between min-w-0">
      <div>
        <div className="panel-header">
          <h2>FIRMWARE &amp; QUICKSTART {"//"} ARDUINO IDE / CLI</h2>
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(QUICKSTART_TABS) as Array<keyof typeof QUICKSTART_TABS>).map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`px-2 py-0.5 font-mono text-[10px] border transition ${
                  activeTab === key
                    ? "bg-signal text-canvas border-signal font-bold"
                    : "bg-raised text-muted border-line hover:text-ink"
                }`}
              >
                {QUICKSTART_TABS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <ScrollRegion
            label={`${QUICKSTART_TABS[activeTab].label} snippet`}
            className="border border-line bg-canvas p-4 font-mono text-xs text-ink"
          >
            <pre className="leading-relaxed">{QUICKSTART_TABS[activeTab].code}</pre>
          </ScrollRegion>
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-6 flex flex-wrap items-center justify-between gap-3">
        <SketchActions copyText={QUICKSTART_TABS[activeTab].code} copyLabel="COPY SNIPPET" />
        <Link
          href="/playground"
          className="font-mono text-xs text-signal hover:underline font-bold"
        >
          TEST IN 3D STAGE →
        </Link>
      </div>
    </div>
  );
}
