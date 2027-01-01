import Link from "next/link";
import { ModuleInspector } from "@/components/features/hardware/module-inspector";
import { WiringLab } from "@/components/features/hardware/wiring-lab";
import { SketchActions } from "@/components/features/sketch-actions";
import { Panel } from "@/components/ui/panel";
import { ScrollRegion } from "@/components/ui/scroll-region";
import { FULL_ARDUINO_SKETCH, SKETCH_FILENAME } from "@/lib/firmware-sketch";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Arduino Robot Wiring and Pinout",
  description:
    "Pin map, ratings and wiring diagram for the KinetiX robot: Arduino UNO, HC-SR04 sonar, L298N driver and SG90 gripper, plus a wiring fault simulator.",
  path: "/hardware",
});

export default function HardwarePage() {
  return (
    <main
      id="main"
      className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8"
    >
      <div className="border border-line bg-surface p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] sm:text-xs text-signal uppercase tracking-widest mb-2">
            {"//"} MECHATRONIC ARCHITECTURE &amp; PINOUT TOPOLOGY
          </div>
          <h1 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl uppercase text-ink">
            HARDWARE &amp; WIRING SPECIFICATION
          </h1>
          <p className="text-xs sm:text-base text-muted mt-3 max-w-3xl leading-relaxed">
            Complete electrical ratings, pin-level signal mapping, interactive wiring fault
            validator, and unified Common Ground bus topology for the KinetiX mobile pick-and-place
            platform.
          </p>
        </div>
        <Link href="/playground" className="brutal-btn brutal-btn-primary shrink-0">
          INSPECT IN 3D X-RAY →
        </Link>
      </div>
      <ModuleInspector />
      <WiringLab />
      <Panel
        title={`FIRMWARE // ${SKETCH_FILENAME}`}
        aside={<SketchActions copyText={FULL_ARDUINO_SKETCH} copyLabel="COPY SKETCH" />}
      >
        <ScrollRegion
          label="Arduino sketch source"
          className="p-4 sm:p-6 bg-canvas font-mono text-xs text-ink overflow-y-auto max-h-[520px]"
        >
          <pre className="leading-relaxed select-text">{FULL_ARDUINO_SKETCH}</pre>
        </ScrollRegion>
      </Panel>
    </main>
  );
}
