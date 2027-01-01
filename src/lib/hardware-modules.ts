export interface HardwareSpecItem {
  label: string;
  value: string;
}

export interface HardwareModule {
  id: string;
  code: string;
  number: number;
  name: string;
  shortName: string;
  category: string;
  busTag: string;
  accent: string;
  role: string;
  engineeringNote: string;
  specs: HardwareSpecItem[];
  pinsUsed: string[];
}

export const HARDWARE_MODULES: HardwareModule[] = [
  {
    id: "arduino",
    code: "MOD_01",
    number: 1,
    name: "Arduino UNO R3 (ATmega328P)",
    shortName: "Arduino UNO",
    category: "CONTROLLER // BRAIN",
    busTag: "16 MHz · 5V GPIO",
    accent: "#00e5ff",
    role: "Executes the 5-state control loop at 16 MHz: triggers the HC-SR04, times the Echo pulse via pulseIn(), computes distance d = t / 58, drives L298N direction/PWM pins, and generates the 50 Hz servo control signal.",
    engineeringNote:
      "Each ATmega328P GPIO pin sources at most ~20 mA safe continuous current at 5 V — far below the 100–500 mA required by DC gearmotors, necessitating the L298N power stage.",
    specs: [
      { label: "MCU Architecture", value: "8-bit AVR ATmega328P" },
      { label: "Clock Frequency", value: "16 MHz Ceramic Resonator" },
      { label: "Logic / Input Voltage", value: "5 V Logic (7–12 V Vin)" },
      { label: "Digital I/O Pins", value: "14 Pins (6 Hardware PWM ~)" },
      { label: "Analog Inputs", value: "6 Channels (10-bit ADC)" },
      { label: "Memory", value: "32 KB Flash · 2 KB SRAM" },
      { label: "Max GPIO Current", value: "~20 mA per pin" },
    ],
    pinsUsed: [
      "D10 (OUTPUT) → HC-SR04 Trig (10 µs pulse)",
      "D11 (INPUT)  → HC-SR04 Echo (Time-of-Flight)",
      "D5  (PWM ~)  → L298N ENA (Left Motor Speed)",
      "D7 / D8      → L298N IN1 / IN2 (Left Dir)",
      "D6  (PWM ~)  → L298N ENB (Right Motor Speed)",
      "D4 / D2      → L298N IN3 / IN4 (Right Dir)",
      "D9  (PWM ~)  → SG90 Servo Signal (50 Hz)",
    ],
  },
  {
    id: "hcsr04",
    code: "MOD_02",
    number: 2,
    name: "HC-SR04 Ultrasonic Ranging Module",
    shortName: "HC-SR04 Sonar",
    category: "SENSING // INPUT",
    busTag: "40 kHz · 15° CONE",
    accent: "#ffb300",
    role: "Non-contact acoustic time-of-flight distance sensor. Emits an 8-cycle burst of 40 kHz ultrasound from Transmitter (T) and measures round-trip reflection time at Receiver (R).",
    engineeringNote:
      "Sound travels at 343 m/s (0.0343 cm/µs). Dividing round-trip travel by 2 yields d = (t × 0.0343) / 2 = t / 58.3 cm. At d = 20 cm, Echo stays HIGH for 1160 µs.",
    specs: [
      { label: "Detection Range", value: "2 cm – 400 cm" },
      { label: "Acoustic Frequency", value: "40 kHz (8-Pulse Burst)" },
      { label: "Directional Cone", value: "≈ 15° Effective Beam Angle" },
      { label: "Supply Voltage", value: "5.0 V DC (~15 mA active)" },
      { label: "Trigger Pulse", value: "10 µs HIGH on Trig Pin" },
      { label: "Governing Formula", value: "d (cm) = Echo (µs) ÷ 58" },
    ],
    pinsUsed: [
      "VCC  → Arduino 5V Rail",
      "Trig → Arduino Pin D10",
      "Echo → Arduino Pin D11",
      "GND  → Common System Ground (0V)",
    ],
  },
  {
    id: "l298n",
    code: "MOD_03",
    number: 3,
    name: "L298N Dual Full-Bridge Driver",
    shortName: "L298N H-Bridge",
    category: "POWER STAGE // MUSCLE",
    busTag: "2A/CH · DUAL H-BRIDGE",
    accent: "#ff2a2a",
    role: "Amplifies low-current 5 V logic signals from the Arduino into high-current bidirectional 7.4 V–12 V power for two independent DC motor channels using dual H-Bridge switch networks (S1–S4).",
    engineeringNote:
      "Closing diagonal pair S1+S4 drives current left-to-right (Forward); closing S3+S2 reverses polarity (Reverse); closing S1+S3 or S2+S4 dynamically brakes the rotor.",
    specs: [
      { label: "Topology", value: "Dual Full H-Bridge (L298N IC)" },
      { label: "Continuous Current", value: "2.0 A per channel (4 A total)" },
      { label: "Motor Supply Range", value: "5 V – 35 V DC" },
      { label: "Internal BJT Drop", value: "~2.0 V thermal drop across IC" },
      { label: "On-Board Regulator", value: "78M05 5V Output (when Vin > 7V)" },
      { label: "Speed Modulation", value: "8-bit PWM on ENA / ENB (0–255)" },
    ],
    pinsUsed: [
      "ENA (D5), IN1 (D7), IN2 (D8) → Motor A (Left)",
      "ENB (D6), IN3 (D4), IN4 (D2) → Motor B (Right)",
      "OUT1 / OUT2 → Left Gearmotors",
      "OUT3 / OUT4 → Right Gearmotors",
      "12V → Battery (+), GND → Battery (–) & Arduino GND",
    ],
  },
  {
    id: "motors",
    code: "MOD_04",
    number: 4,
    name: "1:48 Geared DC Motors & 65mm Wheels",
    shortName: "DC Gearmotors",
    category: "LOCOMOTION // DRIVE",
    busTag: "1:48 TORQUE · DIFF DRIVE",
    accent: "#00e676",
    role: "Converts electrical power into high-torque mechanical wheel rotation. Differential speed control between left and right wheel pairs steers and spins the robot without a steering rack.",
    engineeringNote:
      "A bare hobby DC motor spins at >8,000 RPM with negligible torque. The 1:48 multi-stage spur gearbox steps speed down to ~150 RPM while multiplying shaft torque nearly 48×.",
    specs: [
      { label: "Nominal Voltage", value: "6.0 V – 12.0 V DC" },
      { label: "Reduction Ratio", value: "1:48 Geared Down" },
      { label: "Loaded Wheel Speed", value: "100 – 200 RPM" },
      { label: "Current Draw", value: "150 mA nominal · 1.2 A stall" },
      { label: "Wheel Diameter", value: "65 mm Rubber-Treaded Tyres" },
      { label: "Kinematics", value: "Differential Drive (v_L vs v_R)" },
    ],
    pinsUsed: [
      "Left Motor Terminals  → L298N OUT1 & OUT2",
      "Right Motor Terminals → L298N OUT3 & OUT4",
    ],
  },
  {
    id: "servo",
    code: "MOD_05",
    number: 5,
    name: "SG90 Closed-Loop Servo & 2-Jaw Gripper",
    shortName: "SG90 Gripper",
    category: "MANIPULATION // ACTUATOR",
    busTag: "50 Hz PWM · 1.8 kg·cm",
    accent: "#c084fc",
    role: "Actuates the parallel two-jaw mechanical gripper to open wide (90°) during approach and clamp firmly (30°) around the hollow non-metallic cylinder during transport.",
    engineeringNote:
      "Contains an internal DC motor, reduction gear train, potentiometer shaft sensor, and error-amplifier IC. Driven by a 50 Hz (20 ms) PWM pulse: 1.0 ms = 0°, 1.5 ms = 90°, 2.0 ms = 180°.",
    specs: [
      { label: "Actuator Model", value: "TowerPro SG90 Micro Servo" },
      { label: "Operating Voltage", value: "4.8 V – 6.0 V DC" },
      { label: "Angular Range", value: "0° to 180° (Closed-Loop)" },
      { label: "Stall Torque", value: "1.8 kg·cm at 4.8 V" },
      { label: "PWM Period", value: "20 ms (50 Hz Refresh Rate)" },
      { label: "Gripper Angles", value: "90° (1.5ms Open) · 30° (1.17ms Grip)" },
    ],
    pinsUsed: [
      "Orange (PWM Signal) → Arduino Pin D9",
      "Red (+VCC)          → 5V Regulated Rail",
      "Brown (Ground)      → Common System Ground",
    ],
  },
  {
    id: "chassis",
    code: "MOD_06",
    number: 6,
    name: "Acrylic Chassis, 7.4V Li-Ion Pack & Harness",
    shortName: "Chassis & Power",
    category: "STRUCTURAL & POWER",
    busTag: "7.4V BUS · COMMON GND",
    accent: "#ff5500",
    role: "Provides rigid mechanical mounting with front-mounted sensor/gripper, mid-mounted controller/driver, and rear-mounted 2×18650 Li-ion battery pack for longitudinal balance.",
    engineeringNote:
      "All modules share a mandatory Common Ground bus (0V reference). Without a unified GND between Battery (–), L298N, and Arduino, logic voltages float and cause erratic actuation.",
    specs: [
      { label: "Chassis Frame", value: "Dual-Deck Laser-Cut Acrylic" },
      { label: "Primary Power", value: "2×18650 Li-Ion (7.4 V) / 6×AA (9 V)" },
      { label: "Target Payload", value: "Hollow Non-Metallic Cylinder (<50g)" },
      { label: "Interconnects", value: "Solderless M-M / M-F Jumper Wires" },
      { label: "Reference Bus", value: "Unified Star/Bus Common Ground" },
    ],
    pinsUsed: [
      "Battery (+) → L298N +12V Power Terminal",
      "Battery (–) → Common Ground Bus (L298N GND + Arduino GND)",
      "L298N +5V   → Arduino 5V Rail & Peripherals",
    ],
  },
];
