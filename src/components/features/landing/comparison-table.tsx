import { ScrollRegion } from "@/components/ui/scroll-region";

const ARCHITECTURES = [
  {
    arch: "FIXED-PATH LINE FOLLOWER",
    sensing: "IR Reflectance Only",
    obstacleHandling: "COLLIDES / HALTS PERMANENTLY",
    pickPrecision: "Fixed Track Only",
    autonomy: "LOW (Static)",
    win: false,
  },
  {
    arch: "MANUAL RC TELEOP ROVER",
    sensing: "Human Line-of-Sight",
    obstacleHandling: "OPERATOR STEERED (HIGH LATENCY)",
    pickPrecision: "Operator Dependent",
    autonomy: "NONE (0%)",
    win: false,
  },
  {
    arch: "OPEN-LOOP TIMER BOT",
    sensing: "Dead-Reckoning Delay()",
    obstacleHandling: "BLIND TO DYNAMIC OBSTACLES",
    pickPrecision: "Drifts on Wheel Slip",
    autonomy: "FRAGILE",
    win: false,
  },
  {
    arch: "KINETIX (SONAR + 5-STATE FSM)",
    sensing: "40 kHz HC-SR04 (d = t / 58 cm)",
    obstacleHandling: "AUTONOMOUS ≤ 20 cm SPIN BYPASS",
    pickPrecision: "≤ 5.0 cm Creep + 30° Servo Lock",
    autonomy: "FULL 5-STATE DFA",
    win: true,
  },
];

export function ComparisonTable() {
  return (
    <section className="border-x border-b border-line bg-surface">
      <div className="panel-header">
        <h2>COMPARATIVE EVALUATION {"//"} MOBILE PICK-AND-PLACE ARCHITECTURES</h2>
        <span>QUALITATIVE COMPARISON</span>
      </div>

      <ScrollRegion label="Architecture comparison">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-line bg-well text-muted text-[11px]">
              <th scope="col" className="p-3.5 sm:p-4">
                ARCHITECTURE
              </th>
              <th scope="col" className="p-3.5 sm:p-4">
                SENSING MODALITY
              </th>
              <th scope="col" className="p-3.5 sm:p-4">
                DYNAMIC OBSTACLE RESPONSE
              </th>
              <th scope="col" className="p-3.5 sm:p-4">
                PICK PRECISION
              </th>
              <th scope="col" className="p-3.5 sm:p-4">
                AUTONOMY
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ARCHITECTURES.map((r) => (
              <tr
                key={r.arch}
                className={r.win ? "bg-signal/10 text-ink font-bold" : "text-muted hover:bg-raised"}
              >
                <td className="p-3.5 sm:p-4 whitespace-nowrap">
                  {r.win && <span className="text-signal mr-1.5">★</span>}
                  <span className={r.win ? "text-signal" : "text-ink"}>{r.arch}</span>
                </td>
                <td className="p-3.5 sm:p-4 whitespace-nowrap">{r.sensing}</td>
                <td className="p-3.5 sm:p-4 whitespace-nowrap">{r.obstacleHandling}</td>
                <td className="p-3.5 sm:p-4 whitespace-nowrap">{r.pickPrecision}</td>
                <td className="p-3.5 sm:p-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-0.5 border text-[10px] ${
                      r.win ? "border-ok text-ok bg-ok/10" : "border-line-hi text-muted"
                    }`}
                  >
                    {r.autonomy}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </section>
  );
}
