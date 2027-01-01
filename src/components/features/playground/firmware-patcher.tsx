"use client";

import { Zap } from "lucide-react";
import { type FormEvent, useState } from "react";
import {
  DEFAULT_FIRMWARE,
  FIRMWARE_LIMITS,
  type FirmwareParams,
  sanitizeFirmware,
} from "@/lib/firmware-params";
import { soundEngine } from "@/lib/sound-engine";

type Draft = Record<keyof FirmwareParams, string>;

const FIELDS: { key: keyof FirmwareParams; name: string; unit: string; note?: string }[] = [
  { key: "pickDistCm", name: "PICK_DIST_CM", unit: "cm" },
  { key: "obstacleThresholdCm", name: "AVOID_DIST_CM", unit: "cm" },
  { key: "gripClosedDeg", name: "GRIP_CLOSED_DEG", unit: "°", note: "above 52° slips" },
  { key: "maxLoadKg", name: "MAX_LOAD_KG", unit: "kg" },
];

const toDraft = (params: FirmwareParams): Draft => ({
  pickDistCm: String(params.pickDistCm),
  obstacleThresholdCm: String(params.obstacleThresholdCm),
  gripClosedDeg: String(params.gripClosedDeg),
  maxLoadKg: String(params.maxLoadKg),
  motorPwm: String(params.motorPwm),
});

const fromDraft = (draft: Draft): FirmwareParams => ({
  pickDistCm: Number.parseFloat(draft.pickDistCm),
  obstacleThresholdCm: Number.parseFloat(draft.obstacleThresholdCm),
  gripClosedDeg: Number.parseFloat(draft.gripClosedDeg),
  maxLoadKg: Number.parseFloat(draft.maxLoadKg),
  motorPwm: Number.parseFloat(draft.motorPwm),
});

/** Edits the sketch constants and applies them to the running simulation. */
export function FirmwarePatcher({ onFlash }: { onFlash: (params: FirmwareParams) => void }) {
  const [draft, setDraft] = useState(() => toDraft(DEFAULT_FIRMWARE));
  const [applied, setApplied] = useState<FirmwareParams | null>(null);

  const edit = (key: keyof FirmwareParams, value: string) => {
    setApplied(null);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = sanitizeFirmware(fromDraft(draft));
    onFlash(params);
    setDraft(toDraft(params));
    setApplied(params);
    soundEngine.playFlashSuccess();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="p-3.5 bg-canvas font-mono text-xs space-y-2.5"
    >
      <p className="text-[10px] text-ok">
        {"// CHANGE A CONSTANT, THEN FLASH THE VIRTUAL ATMEGA328P"}
      </p>
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        {FIELDS.map(({ key, name, unit, note }) => {
          const { min, max } = FIRMWARE_LIMITS[key];
          return (
            <label
              key={key}
              htmlFor={`fw-${key}`}
              className="border border-line bg-raised p-2 block"
            >
              <span className="text-[9px] text-muted block">
                {name} ({min}–{max} {unit}
                {note ? `, ${note}` : ""})
              </span>
              <input
                id={`fw-${key}`}
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                value={draft[key]}
                onChange={(e) => edit(key, e.target.value)}
                className="w-full bg-transparent text-signal font-bold mt-0.5 tabular-nums"
              />
            </label>
          );
        })}
      </div>

      <label htmlFor="fw-motorPwm" className="block space-y-1">
        <span className="flex justify-between text-[10px]">
          <span className="text-muted">CRUISE_PWM (ENA/ENB):</span>
          <span className="text-signal font-bold tabular-nums">{draft.motorPwm} / 255</span>
        </span>
        <input
          id="fw-motorPwm"
          type="range"
          min={FIRMWARE_LIMITS.motorPwm.min}
          max={FIRMWARE_LIMITS.motorPwm.max}
          value={draft.motorPwm}
          onChange={(e) => edit("motorPwm", e.target.value)}
          className="w-full accent-signal cursor-pointer"
        />
      </label>

      <button type="submit" className="brutal-btn brutal-btn-primary w-full !py-2">
        <Zap size={14} aria-hidden="true" />
        FLASH TO VIRTUAL UNO
      </button>
      <p role="status" className="min-h-8 text-[10px] text-ok">
        {applied &&
          `APPLIED: PICK ≤ ${applied.pickDistCm} cm · AVOID ≤ ${applied.obstacleThresholdCm} cm · GRIP ${applied.gripClosedDeg}° · MAX ${applied.maxLoadKg} kg · PWM ${applied.motorPwm}`}
      </p>
    </form>
  );
}
