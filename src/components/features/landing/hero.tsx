import Link from "next/link";
import { SubsystemReference } from "./subsystem-reference";

export function Hero() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 border-x border-b border-line">
      {/* Left 7 Cols */}
      <div className="lg:col-span-7 p-5 sm:p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-line flex flex-col justify-between min-w-0">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-signal mb-4 sm:mb-6">
            <span className="w-2 h-2 shrink-0 bg-signal inline-block" />
            <span>
              ATMEGA328P {"//"} 40KHZ HC-SR04 SONAR {"//"} L298N H-BRIDGE {"//"} SG90 PWM
            </span>
          </div>

          <h1 className="font-display font-black uppercase text-[clamp(42px,9.5vw,98px)] leading-[0.9] tracking-tight text-ink mb-5 sm:mb-6 break-words">
            FIXED-PATH
            <br />
            ROBOTS FAIL ON
            <br />
            <span className="text-signal">FIRST CONTACT.</span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-muted max-w-xl leading-relaxed mb-6 sm:mb-8">
            Pre-programmed line followers and open-loop timers break the moment an unexpected crate
            blocks the corridor. <strong className="text-ink font-semibold">KinetiX</strong> is an
            autonomous mobile pick-and-place platform and real-time{" "}
            <strong className="text-ink font-semibold">3D WebGL Digital Twin</strong> driven by a
            deterministic{" "}
            <strong className="text-ink font-semibold">5-State Finite State Machine</strong> on an
            Arduino UNO — combining <code className="text-signal">40 kHz</code> ultrasonic
            time-of-flight ranging (<code className="text-ok">d = t / 58 cm</code>),{" "}
            <strong className="text-ink font-semibold">L298N dual H-Bridge</strong> differential
            steering, and <strong className="text-ink font-semibold">50 Hz closed-loop SG90</strong>{" "}
            servo manipulation.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
          <Link href="/playground" className="brutal-btn brutal-btn-primary w-full sm:w-auto">
            LAUNCH 3D PLAYGROUND →
          </Link>
          <Link href="/hardware" className="brutal-btn w-full sm:w-auto">
            HARDWARE &amp; PINOUT →
          </Link>
          <Link href="/how-it-works" className="brutal-btn w-full sm:w-auto">
            KINEMATICS &amp; MATH →
          </Link>
        </div>
      </div>

      <SubsystemReference />
    </section>
  );
}
