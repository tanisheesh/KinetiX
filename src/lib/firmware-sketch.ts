/** Simplified loop shown next to the 3D stage; line numbers match `activeCodeLine`. */
export const STATE_MACHINE_CODE = [
  { line: 1, code: "d = readDistanceCm();          // HC-SR04: d = echo_us / 58.0" },
  { line: 2, code: "if (state == SEARCH) {" },
  { line: 3, code: "  if (d > 5.0) forward();      // Approach payload in Pick Zone" },
  { line: 4, code: "  else { stopMotors(); state = PICK; }" },
  { line: 5, code: "} else if (state == PICK) {" },
  { line: 6, code: "  gripper.write(30); kg = readLoadSensorKg();" },
  { line: 7, code: "  if (kg > MAX_LOAD_KG) { gripper.write(90); rejectOverload(); }" },
  { line: 8, code: "  else { delay(600); state = CARRY; }" },
  { line: 9, code: "} else if (state == CARRY) {" },
  { line: 10, code: "  if (d <= 20.0) { stopMotors(); turn(); } // Avoid obstacle" },
  { line: 11, code: "  else if (!atTarget()) forward();" },
  { line: 12, code: "  else { stopMotors(); state = PLACE; }" },
  { line: 13, code: "} else if (state == PLACE) {" },
  { line: 14, code: "  gripper.write(90); delay(1000); state = DONE;" },
  { line: 15, code: "} else stopMotors();           // Autonomous cycle complete" },
];

export const SKETCH_FILENAME = "KinetiX_Autonomous_Pick_Place.ino";

/** The complete sketch that runs on the Arduino UNO. Keep its pins in sync with HARDWARE_MODULES. */
export const FULL_ARDUINO_SKETCH = `// ============================================================================
// KINETIX // AUTONOMOUS ULTRASONIC PICK-AND-PLACE ROBOT FIRMWARE
// Hardware: Arduino UNO (ATmega328P) + HC-SR04 + L298N H-Bridge + SG90 Servo
// ============================================================================

#include <Servo.h>

// --- Hardware Pin Definitions ---
const int TRIG_PIN  = 10;  // HC-SR04 Trigger Input (10 us HIGH pulse)
const int ECHO_PIN  = 11;  // HC-SR04 Echo Output (Time-of-Flight pulse)

const int ENA_PIN   = 5;   // Left Motor Channel Speed (PWM 0-255)
const int IN1_PIN   = 7;   // Left H-Bridge Direction Input 1
const int IN2_PIN   = 8;   // Left H-Bridge Direction Input 2

const int ENB_PIN   = 6;   // Right Motor Channel Speed (PWM 0-255)
const int IN3_PIN   = 4;   // Right H-Bridge Direction Input 3
const int IN4_PIN   = 2;   // Right H-Bridge Direction Input 4

const int SERVO_PIN = 9;   // SG90 Gripper Servo PWM Signal (50 Hz / 20 ms)

// --- Tunable Control Thresholds ---
const int GRIP_OPEN_DEG     = 90;  // 1.50 ms pulse -> Jaws open wide
const int GRIP_CLOSED_DEG   = 30;  // 1.17 ms pulse -> Jaws clamp cylinder
const float PICK_DIST_CM    = 5.0; // Stop & grip distance threshold
const float AVOID_DIST_CM   = 20.0;// Obstacle avoidance distance threshold

const int CRUISE_PWM        = 170; // Normal forward duty cycle (0-255)
const int CREEP_PWM         = 115; // Slow precision approach duty cycle
const int SPIN_PWM          = 190; // Differential turn duty cycle

enum RobotState { SEARCH, PICK, CARRY, PLACE, DONE };
RobotState state = SEARCH;
Servo gripper;

unsigned long carryElapsedMs = 0;
unsigned long prevLoopMs     = 0;
const unsigned long TARGET_REACH_MS = 8000;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  pinMode(ENA_PIN, OUTPUT); pinMode(IN1_PIN, OUTPUT); pinMode(IN2_PIN, OUTPUT);
  pinMode(ENB_PIN, OUTPUT); pinMode(IN3_PIN, OUTPUT); pinMode(IN4_PIN, OUTPUT);

  gripper.attach(SERVO_PIN);
  gripper.write(GRIP_OPEN_DEG);
  stopMotors();
  delay(1000);
  prevLoopMs = millis();
}

float readDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long durationUs = pulseIn(ECHO_PIN, HIGH, 30000);
  if (durationUs == 0) return 400.0;
  return (float)durationUs / 58.0; // Time-of-Flight: d = (t * 0.0343) / 2 = t / 58
}

void forward(int pwm) {
  digitalWrite(IN1_PIN, HIGH); digitalWrite(IN2_PIN, LOW); analogWrite(ENA_PIN, pwm);
  digitalWrite(IN3_PIN, HIGH); digitalWrite(IN4_PIN, LOW); analogWrite(ENB_PIN, pwm);
}

void spinRight(int pwm) {
  digitalWrite(IN1_PIN, HIGH); digitalWrite(IN2_PIN, LOW); analogWrite(ENA_PIN, pwm);
  digitalWrite(IN3_PIN, LOW);  digitalWrite(IN4_PIN, HIGH); analogWrite(ENB_PIN, pwm);
}

void reverseSlow(int pwm) {
  digitalWrite(IN1_PIN, LOW);  digitalWrite(IN2_PIN, HIGH); analogWrite(ENA_PIN, pwm);
  digitalWrite(IN3_PIN, LOW);  digitalWrite(IN4_PIN, HIGH); analogWrite(ENB_PIN, pwm);
}

void stopMotors() {
  digitalWrite(IN1_PIN, LOW); digitalWrite(IN2_PIN, LOW); analogWrite(ENA_PIN, 0);
  digitalWrite(IN3_PIN, LOW); digitalWrite(IN4_PIN, LOW); analogWrite(ENB_PIN, 0);
}

bool atTarget() {
  return carryElapsedMs >= TARGET_REACH_MS;
}

void loop() {
  unsigned long now = millis();
  unsigned long dt = now - prevLoopMs;
  prevLoopMs = now;

  float d = readDistanceCm();

  if (state == SEARCH) {
    if (d > PICK_DIST_CM) {
      forward(d < 22.0 ? CREEP_PWM : CRUISE_PWM);
    } else {
      stopMotors();
      state = PICK;
    }
  } else if (state == PICK) {
    gripper.write(GRIP_CLOSED_DEG);
    delay(1000);
    state = CARRY;
    carryElapsedMs = 0;
  } else if (state == CARRY) {
    if (d <= AVOID_DIST_CM) {
      stopMotors();
      delay(200);
      spinRight(SPIN_PWM);
      delay(450);
      stopMotors();
    } else if (!atTarget()) {
      forward(CRUISE_PWM);
      carryElapsedMs += dt;
    } else {
      stopMotors();
      state = PLACE;
    }
  } else if (state == PLACE) {
    gripper.write(GRIP_OPEN_DEG);
    delay(800);
    reverseSlow(CREEP_PWM);
    delay(450);
    stopMotors();
    state = DONE;
  } else {
    stopMotors();
  }
  delay(40);
}`;
