"use client";

import { useCopy } from "@/hooks/use-copy";
import { downloadFile } from "@/lib/download-file";
import { FULL_ARDUINO_SKETCH, SKETCH_FILENAME } from "@/lib/firmware-sketch";

const COPY_LABEL = { copied: "COPIED", failed: "COPY BLOCKED, SELECT TEXT" } as const;

interface SketchActionsProps {
  copyText: string;
  copyLabel: string;
}

/** Copy button for a snippet next to the full sketch download. */
export function SketchActions({ copyText, copyLabel }: SketchActionsProps) {
  const { state, copy } = useCopy();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => copy(copyText)} className="brutal-btn !py-2 !px-3.5">
        <span aria-live="polite">{state === "idle" ? copyLabel : COPY_LABEL[state]}</span>
      </button>
      <button
        type="button"
        onClick={() => downloadFile(SKETCH_FILENAME, FULL_ARDUINO_SKETCH)}
        className="brutal-btn brutal-btn-primary !py-2 !px-4"
      >
        DOWNLOAD .INO ↓
      </button>
    </div>
  );
}
