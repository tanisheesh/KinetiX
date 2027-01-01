import { describe, expect, it } from "vitest";
import { createRobotState } from "@/lib/sim/robot-state";
import { buildTelemetry } from "@/lib/sim/telemetry";
import { makeInputs, makeObstacle, runSim } from "./helpers";

describe("autonomous mission", () => {
  it("walks the five states and delivers the payload", () => {
    const inputs = makeInputs();
    const { rp, cur, states } = runSim(inputs, 40);
    expect(states).toEqual(["SEARCH", "PICK", "CARRY", "PLACE", "DONE"]);
    expect(cur.cylinderPos).toEqual(inputs.targetPos);
    expect(buildTelemetry(rp, cur, 0).sortedCount).toBe(1);
  });

  it("refuses an overweight payload and sounds the alarm once", () => {
    const { rp, cur, states, overloads } = runSim(makeInputs({ singlePayloadWeightKg: 20 }), 40);
    expect(states).not.toContain("CARRY");
    expect(overloads).toBe(1);
    expect(buildTelemetry(rp, cur, 0)).toMatchObject({ sortedCount: 0, isOverloaded: true });
  });

  it("carries exactly the rated maximum load", () => {
    const { rp } = runSim(makeInputs({ singlePayloadWeightKg: 15 }), 40);
    expect(rp.subStageText).toContain("MISSION COMPLETE");
  });

  it("skips the heavy cylinder in multi-sort and delivers the other two", () => {
    const { rp, cur } = runSim(makeInputs({ multiSortEnabled: true }), 90);
    expect(rp.multiPayloads.map((p) => [p.done, p.rejected])).toEqual([
      [true, false],
      [false, true],
      [true, false],
    ]);
    expect(buildTelemetry(rp, cur, 0)).toMatchObject({ sortedCount: 2, totalPayloads: 3 });
  });

  // Regression: a dropped payload was counted as delivered and its fault text was overwritten.
  it("reports a slipped payload as a fault, not a delivery", () => {
    const { rp, cur, states } = runSim(makeInputs({ gripClosedDeg: 60 }), 40);
    expect(states).not.toContain("PLACE");
    expect(rp.subStageText).toContain("PAYLOAD SLIP FAULT");
    expect([rp.in1, rp.in2, rp.in3, rp.in4, rp.leftPwm]).toEqual([0, 0, 0, 0, 0]);
    expect(buildTelemetry(rp, cur, 0).sortedCount).toBe(0);
  });

  it("stops when the corridor is sealed", () => {
    const obstacles = [-3.5, -1.75, 0, 1.75, 3.5].map((z) =>
      makeObstacle({ z, w: 0.75, d: 1.75 })
    );
    const { rp } = runSim(makeInputs({ obstacles }), 20);
    expect(rp.subStageText).toContain("NO VALID PATH");
  });
});

describe("faults and teleop", () => {
  it("brownout stops the motors and drops the supply voltage", () => {
    const wiringFaults = { noCommonGnd: false, swapLeftPolarity: false, lowBatteryBrownout: true };
    const { rp, cur } = runSim(makeInputs({ wiringFaults }), 2);
    expect(buildTelemetry(rp, cur, 0)).toMatchObject({ leftPwm: 0, batteryVoltage: 4.8 });
  });

  it("drives forward on W and stays inside the arena", () => {
    const manualKeys = { w: true, a: false, s: false, d: false, gripClosed: false };
    const { rp } = runSim(
      makeInputs({ mode: "manual", manualKeys, cylinderPos: { x: 0, z: 3 } }),
      20
    );
    expect(rp.x).toBeGreaterThan(-6.4);
    expect(rp.x).toBeLessThanOrEqual(7.3);
  });

  // Regression: teleop left IN1..IN4 and PWM at their old values, so the panels showed idle motors.
  it("reports the H-bridge pins that match the pressed key", () => {
    const manualKeys = { w: true, a: false, s: false, d: false, gripClosed: false };
    const { rp } = runSim(makeInputs({ mode: "manual", manualKeys }), 0.5);
    expect([rp.in1, rp.in2, rp.in3, rp.in4, rp.leftPwm]).toEqual([1, 0, 1, 0, 170]);
  });
});

describe("createRobotState", () => {
  it("faces the first payload of the active queue", () => {
    expect(createRobotState(makeInputs()).heading).toBeCloseTo(0);
    expect(createRobotState(makeInputs({ multiSortEnabled: true })).heading).toBeLessThan(0);
  });
});
