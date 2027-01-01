export type FaultType = "none" | "no_gnd" | "swap_in1_in2" | "brownout" | "direct_gpio";

export const WIRING_FAULTS: Record<
  FaultType,
  {
    code: string;
    label: string;
    domain: string;
    status: string;
    diagnosis: string;
    electricalEffect: string;
  }
> = {
  none: {
    code: "NOMINAL",
    label: "ALL WIRES NOMINAL",
    domain: "REFERENCE TOPOLOGY",
    status: "PASS // BUS HEALTHY",
    diagnosis:
      "All modules share a unified 0V Common Ground reference. L298N receives 7.4V from the 2x18650 pack (delivering ~5.4V to motors after the 2V BJT drop), while Arduino GPIO pins source <5mA logic signals.",
    electricalEffect: "Vin = 7.4V | V_logic = 5.0V | I_gpio = 4.2mA (<20mA limit)",
  },
  no_gnd: {
    code: "FAULT_01",
    label: "DISCONNECT COMMON GND",
    domain: "GROUND ISOLATION FAULT",
    status: "CRITICAL // FLOATING REFERENCE",
    diagnosis:
      "Arduino GND and L298N Battery (–) are isolated. Because digital HIGH (5V) is measured relative to 0V GND, the L298N input gates see floating random potentials and trigger erratic, uncontrollable motor switching.",
    electricalEffect: "V_ref(UNO) ≠ V_ref(L298N) → IN1..IN4 Float Indeterminately",
  },
  swap_in1_in2: {
    code: "FAULT_02",
    label: "SWAP IN1 ↔ IN2 POLARITY",
    domain: "H-BRIDGE PHASE INVERSION",
    status: "ERROR // H-BRIDGE REVERSED",
    diagnosis:
      "Pin D7 and D8 are crossed on Channel A. When forward() sets D7=HIGH and D8=LOW, the L298N closes S3+S2 instead of S1+S4, spinning the left wheels in reverse while right wheels drive forward — locking the rover in a continuous left spin.",
    electricalEffect: "Channel A: S3+S2 Closed (Reverse) | Channel B: S1+S4 Closed (Forward)",
  },
  brownout: {
    code: "FAULT_03",
    label: "BATTERY SAG (4.8V < 7.0V)",
    domain: "UNDERVOLTAGE BROWNOUT",
    status: "BROWNOUT // MCU RESET LOOP",
    diagnosis:
      "The L298N drops ~2.0V internally across its bipolar transistors and its 78M05 5V regulator requires Vin > 7.0V. At 4.8V input, motors receive only ~2.8V (stalling under load) and motor start-up current dips Vcc below the ATmega328P brownout threshold, resetting the Arduino.",
    electricalEffect: "V_motor = 4.8V - 2.0V = 2.8V (Stall) | 5V Rail Collapses → MCU Reset",
  },
  direct_gpio: {
    code: "FAULT_04",
    label: "BYPASS L298N (DIRECT GPIO)",
    domain: "GPIO OVERCURRENT & BACK-EMF",
    status: "DAMAGE // PIN D7 OVERCURRENT",
    diagnosis:
      "Connecting a 1:48 DC gearmotor directly to Arduino Pin D7 draws 150–500 mA (and >1A at stall) from a pin rated for 20 mA absolute continuous output, burning out the ATmega328P output transistor and injecting inductive back-EMF spikes into the 5V rail.",
    electricalEffect: "I_load = 480 mA >> 20 mA Max Rating → ATmega328P I/O Pin Thermal Failure",
  },
};
