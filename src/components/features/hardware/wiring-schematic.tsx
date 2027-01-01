import { type FaultType, WIRING_FAULTS } from "@/lib/wiring-faults";

/** Pin-level schematic. Keep the pins in sync with the sketch and HARDWARE_MODULES. */
export function WiringSchematic({ activeFault }: { activeFault: FaultType }) {
  return (
    <svg
      role="img"
      aria-label={`Wiring diagram: ${WIRING_FAULTS[activeFault].label}`}
      viewBox="0 0 920 330"
      className="w-full min-w-[760px] h-auto font-mono"
    >
      <rect
        x="20"
        y="286"
        width="880"
        height="30"
        fill="#111111"
        stroke={activeFault === "no_gnd" ? "#ff2a2a" : "#00e676"}
        strokeWidth="2"
        strokeDasharray={activeFault === "no_gnd" ? "8,6" : "none"}
      />
      <text
        x="460"
        y="305"
        textAnchor="middle"
        fill={activeFault === "no_gnd" ? "#ff2a2a" : "#00e676"}
        fontSize="11"
        fontWeight="bold"
      >
        {activeFault === "no_gnd"
          ? "COMMON GROUND DISCONNECTED — FLOATING LOGIC REFERENCE FAULT"
          : "UNIFIED COMMON GROUND BUS (0V REFERENCE) — Battery (–) · Arduino GND · L298N GND · HC-SR04 GND · SG90 Brown"}
      </text>

      {/* HC-SR04 */}
      <rect
        x="25"
        y="25"
        width="195"
        height="135"
        fill="#111111"
        stroke="#ffb300"
        strokeWidth="2"
      />
      <text x="122" y="48" textAnchor="middle" fill="#ffb300" fontSize="13" fontWeight="bold">
        HC-SR04 SONAR
      </text>
      <text x="122" y="65" textAnchor="middle" fill="#88857e" fontSize="10">
        40 kHz · 15° Cone · 2–400cm
      </text>
      <text x="40" y="90" fill="#f2efe9" fontSize="10">
        VCC → Arduino 5V
      </text>
      <text x="40" y="108" fill="#ffb300" fontSize="10">
        Trig → Pin D10 (10µs)
      </text>
      <text x="40" y="126" fill="#00e676" fontSize="10">
        Echo → Pin D11 (t µs)
      </text>
      <text x="40" y="144" fill="#88857e" fontSize="10">
        GND → Common GND
      </text>

      <line x1="220" y1="104" x2="335" y2="104" stroke="#ffb300" strokeWidth="2.5" />
      <line x1="220" y1="122" x2="335" y2="122" stroke="#00e676" strokeWidth="2.5" />
      <line x1="122" y1="160" x2="122" y2="286" stroke="#88857e" strokeWidth="2" />

      {/* SG90 SERVO */}
      <rect
        x="25"
        y="180"
        width="195"
        height="86"
        fill="#111111"
        stroke="#00e5ff"
        strokeWidth="2"
      />
      <text x="122" y="202" textAnchor="middle" fill="#00e5ff" fontSize="12" fontWeight="bold">
        SG90 SERVO GRIPPER
      </text>
      <text x="40" y="222" fill="#00e5ff" fontSize="10">
        Orange (Sig) → Pin D9~
      </text>
      <text x="40" y="238" fill="#f2efe9" fontSize="10">
        Red (+VCC) → 5V Rail
      </text>
      <text x="40" y="254" fill="#88857e" fontSize="10">
        Brown (GND) → Common GND
      </text>

      <path
        d="M 335 150 L 275 150 L 275 218 L 220 218"
        fill="none"
        stroke="#00e5ff"
        strokeWidth="2.5"
      />
      <line x1="122" y1="266" x2="122" y2="286" stroke="#88857e" strokeWidth="2" />

      {/* ARDUINO UNO */}
      <rect
        x="335"
        y="25"
        width="245"
        height="241"
        fill="#151515"
        stroke={activeFault === "direct_gpio" || activeFault === "brownout" ? "#ff2a2a" : "#f2efe9"}
        strokeWidth="2.5"
      />
      <text x="457" y="50" textAnchor="middle" fill="#f2efe9" fontSize="14" fontWeight="bold">
        ARDUINO UNO R3
      </text>
      <text x="457" y="68" textAnchor="middle" fill="#ffb300" fontSize="10">
        {activeFault === "brownout"
          ? "BROWNOUT RESET LOOP (<5V)"
          : activeFault === "direct_gpio"
            ? "OVERCURRENT FAULT (480mA > 20mA)"
            : "ATmega328P · 16 MHz · 5V Logic"}
      </text>
      <text x="352" y="104" fill="#ffb300" fontSize="10">
        D10 (OUT) : Sonar Trig
      </text>
      <text x="352" y="122" fill="#00e676" fontSize="10">
        D11 (IN) : Sonar Echo
      </text>
      <text x="352" y="150" fill="#00e5ff" fontSize="10">
        D9 (PWM) : Servo 50Hz
      </text>
      <text x="352" y="182" fill="#ff2a2a" fontSize="10">
        D5 (PWM) : L298N ENA
      </text>
      <text x="352" y="200" fill="#ff2a2a" fontSize="10">
        {activeFault === "swap_in1_in2"
          ? "D7 / D8   : SWAPPED (IN2/IN1)!"
          : "D7 / D8   : L298N IN1/IN2"}
      </text>
      <text x="352" y="220" fill="#ff2a2a" fontSize="10">
        D6 (PWM) : L298N ENB
      </text>
      <text x="352" y="238" fill="#ff2a2a" fontSize="10">
        D4 / D2 : L298N IN3/IN4
      </text>

      <line
        x1="457"
        y1="266"
        x2="457"
        y2="286"
        stroke={activeFault === "no_gnd" ? "#ff2a2a" : "#00e676"}
        strokeWidth="2.5"
        strokeDasharray={activeFault === "no_gnd" ? "4,4" : "none"}
      />

      {/* L298N DRIVER */}
      <rect
        x="670"
        y="25"
        width="225"
        height="145"
        fill="#111111"
        stroke="#ff2a2a"
        strokeWidth="2"
        opacity={activeFault === "direct_gpio" ? 0.3 : 1}
      />
      <text x="782" y="48" textAnchor="middle" fill="#ff2a2a" fontSize="13" fontWeight="bold">
        {activeFault === "direct_gpio" ? "BYPASSED (NO DRIVER!)" : "L298N DUAL H-BRIDGE"}
      </text>
      <text x="685" y="72" fill="#f2efe9" fontSize="10">
        ENA(D5) IN1(D7) IN2(D8)
      </text>
      <text x="685" y="90" fill="#f2efe9" fontSize="10">
        ENB(D6) IN3(D4) IN4(D2)
      </text>
      <text x="685" y="114" fill="#ffb300" fontSize="10">
        OUT1/OUT2 → Left Motors
      </text>
      <text x="685" y="132" fill="#ffb300" fontSize="10">
        OUT3/OUT4 → Right Motors
      </text>
      <text x="685" y="152" fill="#00e676" fontSize="10">
        12V In · 5V Reg Out · GND
      </text>

      <line
        x1="580"
        y1="185"
        x2="670"
        y2={activeFault === "swap_in1_in2" ? "95" : "75"}
        stroke="#ff2a2a"
        strokeWidth="2.5"
      />
      <line
        x1="580"
        y1="220"
        x2="670"
        y2={activeFault === "swap_in1_in2" ? "75" : "95"}
        stroke="#ff2a2a"
        strokeWidth="2.5"
      />
      <line x1="782" y1="170" x2="782" y2="286" stroke="#88857e" strokeWidth="2" />

      {activeFault === "direct_gpio" && (
        <path
          d="M 580 200 L 625 200 L 625 225 L 670 225"
          fill="none"
          stroke="#ff2a2a"
          strokeWidth="3.5"
          strokeDasharray="6,3"
        />
      )}

      {/* MOTORS & BATTERY */}
      <rect
        x="670"
        y="188"
        width="225"
        height="78"
        fill="#111111"
        stroke={activeFault === "brownout" ? "#ff2a2a" : "#00e676"}
        strokeWidth="2"
      />
      <text x="782" y="210" textAnchor="middle" fill="#00e676" fontSize="12" fontWeight="bold">
        1:48 MOTORS + 7.4V PACK
      </text>
      <text x="685" y="230" fill="#f2efe9" fontSize="10">
        4x Geared DC Motors (65mm)
      </text>
      <text x="685" y="248" fill={activeFault === "brownout" ? "#ff2a2a" : "#ffb300"} fontSize="10">
        {activeFault === "brownout" ? "SAG FAULT: 4.8V (<7.0V MIN!)" : "2x18650 Li-Ion → L298N 12V"}
      </text>
    </svg>
  );
}
