export type RobotFsmState = "SEARCH" | "PICK" | "CARRY" | "PLACE" | "DONE";

export interface MissionStep {
  step: number;
  phase: 1 | 2;
  title: string;
  state: RobotFsmState;
  hw: string;
  desc: string;
}

export interface ArenaObstacle {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  type: "crate" | "angled" | "foam";
  label: string;
  angle: number;
}

export const FSM_STAGES: {
  id: RobotFsmState;
  code: string;
  label: string;
  condition: string;
  action: string;
}[] = [
  {
    id: "SEARCH",
    code: "STATE_01",
    label: "SEARCH & APPROACH",
    condition: "d > 5.0 cm",
    action: "HC-SR04 scans at 40 kHz; L298N drives motors forward, creeping when d < 20 cm",
  },
  {
    id: "PICK",
    code: "STATE_02",
    label: "PICK OBJECT",
    condition: "d ≤ 5.0 cm",
    action: "Motors halt; SG90 servo rotates from 90° (1.5 ms) to 30° (1.17 ms) to clamp cylinder",
  },
  {
    id: "CARRY",
    code: "STATE_03",
    label: "CARRY & AVOID",
    condition: "Gripper Locked",
    action:
      "Navigates to target; if d ≤ 20 cm, halts and executes orthogonal 90° spin-in-place bypass",
  },
  {
    id: "PLACE",
    code: "STATE_04",
    label: "PLACE AT TARGET",
    condition: "Target Reached",
    action:
      "Halts at drop zone; SG90 returns to 90° open angle and chassis reverses slightly to clear",
  },
  {
    id: "DONE",
    code: "STATE_05",
    label: "MISSION COMPLETE",
    condition: "Payload Released",
    action: "ENA/ENB PWM set to 0, H-Bridge switches open, autonomous cycle terminated",
  },
];

export const TWELVE_STEPS: MissionStep[] = [
  {
    step: 1,
    phase: 1,
    title: "SYSTEM BOOT & INIT",
    state: "SEARCH",
    hw: "Battery · ATmega328P",
    desc: "Arduino UNO boots, configures GPIO directions, attaches D9 servo to 90° open, and zeroes motor PWM.",
  },
  {
    step: 2,
    phase: 1,
    title: "DRIVE TO PICK ZONE",
    state: "SEARCH",
    hw: "L298N · DC Gearmotors",
    desc: "Arduino sets IN1=1, IN2=0, IN3=1, IN4=0 with PWM=170 so both wheel pairs propel the chassis forward.",
  },
  {
    step: 3,
    phase: 1,
    title: "ULTRASONIC OBJECT LOCK",
    state: "SEARCH",
    hw: "HC-SR04 · Pin D10/D11",
    desc: "40 kHz 8-pulse burst reflects off the hollow cylinder; Echo pulse width t (µs) ÷ 58 locates the object.",
  },
  {
    step: 4,
    phase: 1,
    title: "PRECISION CREEP APPROACH",
    state: "SEARCH",
    hw: "HC-SR04 · ENA/ENB PWM",
    desc: "Duty cycle throttles down to creep speed (PWM=115) until cylinder sits ≤ 5 cm centered between open jaws.",
  },
  {
    step: 5,
    phase: 1,
    title: "ACTUATE SERVO GRIPPER",
    state: "PICK",
    hw: "SG90 Servo · Pin D9",
    desc: "Motors brake; Pin D9 shifts 50 Hz pulse width from 1.50 ms (90°) to 1.17 ms (30°), squeezing rubber pads.",
  },
  {
    step: 6,
    phase: 1,
    title: "PAYLOAD LOCK & TRANSITION",
    state: "PICK",
    hw: "Closed-Loop Potentiometer",
    desc: "1000 ms stabilization dwell confirms servo closed-loop torque lock; FSM transitions from PICK to CARRY.",
  },
  {
    step: 7,
    phase: 2,
    title: "CONTINUOUS OBSTACLE SCAN",
    state: "CARRY",
    hw: "HC-SR04 · 15° Sonar Cone",
    desc: "While transporting payload, any echo returning with d ≤ 20 cm (t ≤ 1160 µs) triggers an obstacle interrupt.",
  },
  {
    step: 8,
    phase: 2,
    title: "DIFFERENTIAL SPIN BYPASS",
    state: "CARRY",
    hw: "L298N · H-Bridge S1–S4",
    desc: "Left wheel drives forward (IN1=1, IN2=0) while right wheel reverses (IN3=0, IN4=1) to pivot clear of obstacle.",
  },
  {
    step: 9,
    phase: 2,
    title: "TRAVERSE TO TARGET ZONE",
    state: "CARRY",
    hw: "1:48 Geared Drive",
    desc: "Once ultrasonic line-of-sight reads > 20 cm clear, chassis rejoins trajectory toward designated drop zone.",
  },
  {
    step: 10,
    phase: 2,
    title: "OPEN GRIPPER JAWS",
    state: "PLACE",
    hw: "SG90 Servo · Pin D9",
    desc: "Upon reaching target coordinates, robot halts and commands gripper.write(90) (1.5 ms pulse) to open jaws.",
  },
  {
    step: 11,
    phase: 2,
    title: "DEPOSIT & CLEARANCE BACKUP",
    state: "PLACE",
    hw: "L298N Reverse (S3+S2)",
    desc: "Hollow cylinder rests stably on target pad; robot reverses briefly so open jaws clear the payload.",
  },
  {
    step: 12,
    phase: 2,
    title: "AUTONOMOUS CYCLE HALT",
    state: "DONE",
    hw: "ATmega328P Controller",
    desc: "All H-Bridge enable lines drop LOW (0V), servo remains at 90°, and FSM enters terminal DONE state.",
  },
];
