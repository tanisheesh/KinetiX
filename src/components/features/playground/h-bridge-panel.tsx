import { Panel } from "@/components/ui/panel";
import type { StageTelemetry } from "@/lib/sim/types";

const OPEN = "var(--dim)";
const AMBER = "var(--signal)";
const GREEN = "var(--ok)";
const RED = "var(--danger)";
const GREY = "var(--muted)";

function describeChannel(a: number, b: number, pwm: number): string {
  if (a === 1 && b === 1) return "BRAKE";
  if (pwm === 0 || a === b) return "STOP";
  return a === 1 ? "FWD" : "REV";
}

interface SwitchProps {
  name: string;
  side: "left" | "right";
  top: number;
  closed: boolean;
  color: string;
}

function BridgeSwitch({ name, side, top, closed, color }: SwitchProps) {
  const x = side === "left" ? 55 : 145;
  const openX = side === "left" ? 42 : 158;
  return (
    <>
      <line
        x1={x}
        y1={top}
        x2={closed ? x : openX}
        y2={top + 16}
        stroke={closed ? color : OPEN}
        strokeWidth="3"
      />
      <text x={side === "left" ? 26 : 162} y={top + 12} fill={closed ? color : GREY} fontSize="9">
        {name}
      </text>
    </>
  );
}

/** Left-channel H-bridge: which switches conduct and which way the motor turns. */
function BridgeDiagram({ in1, in2 }: { in1: number; in2: number }) {
  const isBraking = in1 === 1 && in2 === 1;
  const isForward = in1 === 1 && in2 === 0;
  const isReverse = in1 === 0 && in2 === 1;
  let flow = OPEN;
  if (isBraking) flow = AMBER;
  else if (isForward) flow = GREEN;
  else if (isReverse) flow = RED;

  return (
    <svg
      viewBox="0 0 200 105"
      role="img"
      aria-label={`Left motor H-bridge: ${describeChannel(in1, in2, 1)}`}
      className="w-full max-w-[180px] h-20 shrink-0"
    >
      <line x1="20" y1="10" x2="180" y2="10" stroke={AMBER} strokeWidth="2" />
      <text x="4" y="13" fill={AMBER} fontSize="9">
        +V
      </text>
      <line x1="20" y1="95" x2="180" y2="95" stroke={GREY} strokeWidth="2" />
      <text x="2" y="98" fill={GREY} fontSize="9">
        GND
      </text>
      {[55, 145].map((x) => (
        <path key={x} d={`M${x} 10V26M${x} 42V62M${x} 78V95`} stroke={GREY} strokeWidth="2" />
      ))}
      <BridgeSwitch name="S1" side="left" top={26} closed={isForward} color={flow} />
      <BridgeSwitch name="S2" side="left" top={62} closed={isReverse || isBraking} color={flow} />
      <BridgeSwitch name="S3" side="right" top={26} closed={isReverse} color={flow} />
      <BridgeSwitch name="S4" side="right" top={62} closed={isForward || isBraking} color={flow} />
      <path d="M55 52H84M116 52H145" stroke={flow} strokeWidth="2.5" />
      <circle cx="100" cy="52" r="15" fill="var(--raised)" stroke={flow} strokeWidth="2.5" />
      <text x="95" y="56" fill="var(--ink)" fontSize="11" fontWeight="bold">
        M
      </text>
    </svg>
  );
}

/** L298N switch matrix with the direction of both motor channels. */
export function HBridgePanel({ telemetry: t }: { telemetry: StageTelemetry }) {
  const channels = [
    { name: "LEFT", a: t.in1, b: t.in2, pwm: t.leftPwm },
    { name: "RIGHT", a: t.in3, b: t.in4, pwm: t.rightPwm },
  ];
  return (
    <Panel
      title="L298N // H-BRIDGE SWITCH MATRIX"
      aside={
        <span className="text-signal tabular-nums unit-case">
          {t.motorCurrentMa}mA · {t.batteryVoltage}V
        </span>
      }
    >
      <div className="m-3.5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-3 bg-canvas border border-line p-2.5 font-mono">
        <BridgeDiagram in1={t.in1} in2={t.in2} />
        <div className="grid grid-cols-2 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-1.5 text-[10px] w-full">
          {channels.map(({ name, a, b, pwm }) => (
            <div
              key={name}
              className="border border-line bg-raised p-1.5 flex items-center justify-between gap-1"
            >
              <span className="text-muted">
                {name}:{" "}
                <span className="text-ink font-bold">
                  {a}/{b}
                </span>
              </span>
              <span className="text-ok font-bold">{describeChannel(a, b, pwm)}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
