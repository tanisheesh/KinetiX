import Link from "next/link";

const SUBSYSTEMS = [
  { id: "HC-SR04 SONAR", pins: "D10 Trig · D11 Echo", fact: "40 kHz · 15° cone", role: "RANGING" },
  { id: "L298N H-BRIDGE", pins: "ENA D5~ · ENB D6~", fact: "2 A per channel", role: "DRIVE" },
  {
    id: "SG90 GRIPPER",
    pins: "D9~ · 50 Hz PWM",
    fact: "90° (1.5 ms) ↔ 30° (1.17 ms)",
    role: "GRIP",
  },
  {
    id: "ATMEGA328P MCU",
    pins: "16 MHz · 5 V logic",
    fact: "SEARCH→PICK→CARRY→PLACE→DONE",
    role: "CONTROL",
  },
];

/** Pins and ratings of the four active subsystems. */
export function SubsystemReference() {
  return (
    <div className="lg:col-span-5 bg-well flex flex-col justify-between min-w-0">
      <div className="panel-header">
        <h2>SUBSYSTEM REFERENCE {"//"} PINS &amp; RATINGS</h2>
        <span className="text-ok font-bold unit-case">40 ms LOOP DELAY</span>
      </div>

      <div className="p-4 sm:p-6 space-y-4 font-mono text-xs">
        <ul className="space-y-2.5">
          {SUBSYSTEMS.map((s) => (
            <li key={s.id} className="border border-line bg-raised p-2.5 sm:p-3">
              <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                <span className="text-ink font-bold">{s.id}</span>
                <span className="text-[10px] px-1.5 py-0.5 border border-ok text-ok">{s.role}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-x-3 text-[11px] text-muted">
                <span>{s.pins}</span>
                <span>{s.fact}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="border border-line bg-canvas p-3 sm:p-3.5 space-y-1">
          <div className="text-[10px] text-signal tracking-wider">
            TIME-OF-FLIGHT EQUATION [v = 343 m/s]
          </div>
          <div className="text-ok text-[11px] sm:text-xs break-words">
            d(cm) = (t_echo × 0.0343 cm/µs) / 2 ≈ t_echo(µs) ÷ 58
          </div>
        </div>
      </div>

      <div className="border-t border-line px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] sm:text-[11px] text-muted">
        <span>AVOID THRESHOLD: d ≤ 20.0 cm (1160 µs)</span>
        <Link href="/playground" className="text-signal hover:underline font-bold">
          DRAG 3D OBSTACLES LIVE →
        </Link>
      </div>
    </div>
  );
}
