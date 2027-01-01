import type { QueuePayloadItem } from "./types";

type PayloadTemplate = Omit<QueuePayloadItem, "curX" | "curZ" | "rejected" | "done">;

export const MULTI_QUEUE: readonly PayloadTemplate[] = [
  {
    id: 0,
    label: "CYL_AMBER",
    color: "#ffb300",
    weightKg: 8,
    startX: -3.2,
    startZ: -1.2,
    targetX: 5.2,
    targetZ: -1.4,
  },
  {
    id: 1,
    label: "CYL_HEAVY",
    color: "#e11d48",
    weightKg: 20,
    startX: -3.2,
    startZ: 0,
    targetX: 5.2,
    targetZ: 0,
  },
  {
    id: 2,
    label: "CYL_CYAN",
    color: "#00e5ff",
    weightKg: 10,
    startX: -3.2,
    startZ: 1.2,
    targetX: 5.2,
    targetZ: 1.4,
  },
];

export const WEIGHT_DEMO_QUEUE: readonly PayloadTemplate[] = [
  {
    id: 0,
    label: "HEAVY_20KG",
    color: "#e11d48",
    weightKg: 20,
    startX: -3.2,
    startZ: -1.05,
    targetX: 5.2,
    targetZ: -0.9,
  },
  {
    id: 1,
    label: "VALID_10KG",
    color: "#00e676",
    weightKg: 10,
    startX: -3.2,
    startZ: 1.05,
    targetX: 5.2,
    targetZ: 0,
  },
];

export function createPayloads(templates: readonly PayloadTemplate[]): QueuePayloadItem[] {
  return templates.map((p) => ({
    ...p,
    curX: p.startX,
    curZ: p.startZ,
    done: false,
    rejected: false,
  }));
}
