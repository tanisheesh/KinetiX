import { ControlLaws } from "@/components/features/theory/control-laws";
import { DesignRationale, SensorLimits } from "@/components/features/theory/limits-and-rationale";
import { TruthTables } from "@/components/features/theory/truth-tables";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Robot Kinematics and Control Math",
  description:
    "The math behind KinetiX: why sonar distance is t / 58, how an H-bridge switches, how differential drive turns, and how the five-state machine decides.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <main
      id="main"
      className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8"
    >
      <div className="border border-line bg-surface p-5 sm:p-8 lg:p-10">
        <div className="font-mono text-[11px] sm:text-xs text-signal uppercase tracking-widest mb-2">
          {"//"} MATHEMATICAL &amp; CONTROL SYSTEMS SPECIFICATION
        </div>
        <h1 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl uppercase text-ink">
          KINEMATICS, CONTROL LAWS &amp; ARCHITECTURE
        </h1>
        <p className="text-xs sm:text-base text-muted mt-3 max-w-3xl leading-relaxed">
          Governing acoustic time-of-flight equations, H-Bridge switching truth tables, differential
          drive kinematics, SG90 PWM closed-loop feedback, and hardware design tradeoffs.
        </p>
      </div>
      <ControlLaws />
      <TruthTables />
      <SensorLimits />
      <DesignRationale />
    </main>
  );
}
