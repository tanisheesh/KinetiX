"use client";

import { useCallback, useState } from "react";
import { DEFAULT_FIRMWARE, type FirmwareParams } from "@/lib/firmware-params";
import type { ArenaObstacle } from "@/lib/kinetix-data";
import { PRESET_SCENARIOS } from "@/lib/scenarios";
import { createObstacle } from "@/lib/sim/obstacle-factory";
import type { Point, SimInputs, WiringFaultConfig } from "@/lib/sim/types";

const NO_FAULTS: WiringFaultConfig = {
  noCommonGnd: false,
  swapLeftPolarity: false,
  lowBatteryBrownout: false,
};

export interface PlaygroundState extends Omit<SimInputs, "manualKeys"> {
  resetId: number;
  scenarioId: string;
  selectedPart: string;
}

const findScenario = (id: string) =>
  PRESET_SCENARIOS.find((s) => s.id === id) ?? PRESET_SCENARIOS[0];

function createInitialState(): PlaygroundState {
  const { id, obstacles, cylinderPos, targetPos } = PRESET_SCENARIOS[0];
  return {
    ...DEFAULT_FIRMWARE,
    isRunning: true,
    simSpeed: 1,
    mode: "auto",
    resetId: 1,
    singlePayloadWeightKg: 10,
    weightDemoEnabled: false,
    multiSortEnabled: false,
    scenarioId: id,
    obstacles,
    cylinderPos,
    targetPos,
    cameraMode: "orbit",
    selectedPart: "arduino",
    yoloEnabled: false,
    slamEnabled: false,
    pipEnabled: true,
    ghostRaceEnabled: false,
    wallDrawMode: false,
    wiringFaults: NO_FAULTS,
  };
}

/** Owns every setting of the playground and the actions that change them. */
export function usePlayground() {
  const [state, setState] = useState(createInitialState);

  const patch = useCallback((changes: Partial<PlaygroundState>) => {
    setState((prev) => ({ ...prev, ...changes }));
  }, []);

  /** Applies changes and sends the rover back to the start dock. */
  const restart = useCallback((changes: Partial<PlaygroundState> = {}) => {
    setState((prev) => ({ ...prev, isRunning: true, ...changes, resetId: prev.resetId + 1 }));
  }, []);

  const updateObstacles = useCallback((update: (prev: ArenaObstacle[]) => ArenaObstacle[]) => {
    setState((prev) => ({ ...prev, obstacles: update(prev.obstacles) }));
  }, []);

  const setCylinderPos = useCallback((cylinderPos: Point) => patch({ cylinderPos }), [patch]);
  const setSelectedPart = useCallback((selectedPart: string) => patch({ selectedPart }), [patch]);

  const selectScenario = (id: string) => {
    const { obstacles, cylinderPos, targetPos } = findScenario(id);
    restart({
      scenarioId: id,
      obstacles,
      cylinderPos,
      targetPos,
      mode: "auto",
      multiSortEnabled: false,
      weightDemoEnabled: false,
    });
  };

  const reset = () =>
    restart({
      cylinderPos: findScenario(state.scenarioId).cylinderPos,
      wiringFaults: NO_FAULTS,
    });

  const addObstacle = (type: ArenaObstacle["type"]) => {
    const at = { x: Math.random() * 2.8 - 0.2, z: Math.random() * 2.2 - 1.1 };
    updateObstacles((prev) => [...prev, createObstacle(prev, type, at)]);
  };

  const toggleFault = (fault: keyof WiringFaultConfig) =>
    patch({ wiringFaults: { ...state.wiringFaults, [fault]: !state.wiringFaults[fault] } });

  const flash = (params: FirmwareParams) => patch(params);

  return {
    state,
    patch,
    restart,
    reset,
    selectScenario,
    addObstacle,
    toggleFault,
    flash,
    updateObstacles,
    setCylinderPos,
    setSelectedPart,
  };
}

export type Playground = ReturnType<typeof usePlayground>;
