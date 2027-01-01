import { ScrollRegion } from "@/components/ui/scroll-region";

export function TruthTables() {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="panel-frame">
        <div className="panel-header">
          <h2>L298N H-BRIDGE LOGIC TRUTH TABLE</h2>
          <span>MOTOR A (ENA, IN1, IN2)</span>
        </div>
        <ScrollRegion label="H-bridge truth table">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-line bg-well text-muted">
                <th scope="col" className="p-3">
                  ENA
                </th>
                <th scope="col" className="p-3">
                  IN1
                </th>
                <th scope="col" className="p-3">
                  IN2
                </th>
                <th scope="col" className="p-3">
                  ACTIVE SWITCHES
                </th>
                <th scope="col" className="p-3">
                  MOTOR RESPONSE
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="p-3 text-ok">HIGH</td>
                <td className="p-3">1</td>
                <td className="p-3">0</td>
                <td className="p-3 text-signal">S1 + S4 Closed</td>
                <td className="p-3 font-bold text-ink">Forward (Full Speed)</td>
              </tr>
              <tr>
                <td className="p-3 text-ok">HIGH</td>
                <td className="p-3">0</td>
                <td className="p-3">1</td>
                <td className="p-3 text-danger">S3 + S2 Closed</td>
                <td className="p-3 font-bold text-ink">Reverse (Full Speed)</td>
              </tr>
              <tr>
                <td className="p-3 text-muted">HIGH</td>
                <td className="p-3">0</td>
                <td className="p-3">0</td>
                <td className="p-3 text-muted">All Open</td>
                <td className="p-3 text-muted">Stop (Free Coast)</td>
              </tr>
              <tr>
                <td className="p-3 text-danger">HIGH</td>
                <td className="p-3">1</td>
                <td className="p-3">1</td>
                <td className="p-3 text-danger">Low-Side Short</td>
                <td className="p-3 font-bold text-danger">Dynamic Active Brake</td>
              </tr>
              <tr>
                <td className="p-3 text-signal">PWM (0–255)</td>
                <td className="p-3">1</td>
                <td className="p-3">0</td>
                <td className="p-3 text-signal">S1 + S4 Duty</td>
                <td className="p-3 font-bold text-signal">Forward (Speed Modulated)</td>
              </tr>
            </tbody>
          </table>
        </ScrollRegion>
      </div>

      <div className="panel-frame">
        <div className="panel-header">
          <h2>DIFFERENTIAL DRIVE STEERING MATRIX</h2>
          <span>CHASSIS KINEMATICS</span>
        </div>
        <ScrollRegion label="Differential drive truth table">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-line bg-well text-muted">
                <th scope="col" className="p-3">
                  CHASSIS MANEUVER
                </th>
                <th scope="col" className="p-3">
                  LEFT MOTOR (A)
                </th>
                <th scope="col" className="p-3">
                  RIGHT MOTOR (B)
                </th>
                <th scope="col" className="p-3">
                  USE IN KINETIX FSM
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="p-3 font-bold text-ok">Drive Straight Forward</td>
                <td className="p-3">Forward (IN1=1, IN2=0)</td>
                <td className="p-3">Forward (IN3=1, IN4=0)</td>
                <td className="p-3 text-muted">SEARCH &amp; CARRY Cruise</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-signal">Turn Left Arc</td>
                <td className="p-3">Stop / Slow PWM</td>
                <td className="p-3">Forward</td>
                <td className="p-3 text-muted">Heading Alignment</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-signal">Turn Right Arc</td>
                <td className="p-3">Forward</td>
                <td className="p-3">Stop / Slow PWM</td>
                <td className="p-3 text-muted">Heading Alignment</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-cyan">Spin in Place (Zero Radius)</td>
                <td className="p-3">Forward (IN1=1, IN2=0)</td>
                <td className="p-3">Reverse (IN3=0, IN4=1)</td>
                <td className="p-3 text-ink">d ≤ 20 cm Obstacle Bypass</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-danger">Reverse Clearance</td>
                <td className="p-3">Reverse (IN1=0, IN2=1)</td>
                <td className="p-3">Reverse (IN3=0, IN4=1)</td>
                <td className="p-3 text-muted">Step 11 Post-Place Backup</td>
              </tr>
            </tbody>
          </table>
        </ScrollRegion>
      </div>
    </section>
  );
}
