export function KpiStrip() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-x border-b border-line bg-well">
      {[
        {
          num: "40 kHz",
          label: "ULTRASONIC SONAR BURST",
          sub: "8 pulses · 15° cone · 2–400 cm range",
        },
        {
          num: "d = t / 58",
          label: "TIME-OF-FLIGHT PRECISION",
          sub: "1160 µs echo = 20.0 cm stop threshold",
        },
        {
          num: "1:48 GEAR",
          label: "DIFFERENTIAL TORQUE DRIVE",
          sub: "L298N dual H-Bridge · 2A/ch continuous",
        },
        {
          num: "50 Hz PWM",
          label: "CLOSED-LOOP SERVO GRIP",
          sub: "1.50ms (90° Open) ↔ 1.17ms (30° Clamp)",
        },
      ].map((m, idx) => (
        <div
          key={m.label}
          className={`p-5 sm:p-6 border-line ${
            idx < 3 ? "border-b lg:border-b-0 lg:border-r" : ""
          } ${idx % 2 === 0 ? "sm:border-r" : ""} ${idx >= 2 ? "sm:border-b-0" : "sm:border-b"}`}
        >
          <div className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-signal tracking-tight">
            {m.num}
          </div>
          <div className="font-mono text-xs font-bold text-ink mt-2 tracking-wider">{m.label}</div>
          <div className="font-mono text-[11px] text-muted mt-1">{m.sub}</div>
        </div>
      ))}
    </section>
  );
}
