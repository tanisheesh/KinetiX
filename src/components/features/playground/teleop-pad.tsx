import type { DriveKey, useTeleopKeys } from "@/hooks/use-teleop-keys";

const DRIVE_BUTTONS: { key: DriveKey; label: string }[] = [
  { key: "w", label: "▲ FWD" },
  { key: "a", label: "◀ LEFT" },
  { key: "s", label: "▼ REV" },
  { key: "d", label: "▶ RIGHT" },
];

interface TeleopPadProps {
  teleop: ReturnType<typeof useTeleopKeys>;
  closedDeg: number;
}

/** Hold-to-drive buttons for touch, next to the W/A/S/D keys. */
export function TeleopPad({ teleop, closedDeg }: TeleopPadProps) {
  const { keys, setDriveKey, toggleGrip } = teleop;
  return (
    <div className="px-3 py-2.5 border-t border-signal bg-surface-hi flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
      <span className="text-signal text-[10px] sm:text-[11px] font-bold">
        TELEOP ACTIVE {"//"} HOLD A BUTTON, OR USE W/A/S/D AND SPACE
      </span>
      <div className="flex flex-wrap items-center gap-1.5">
        {DRIVE_BUTTONS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onPointerDown={() => setDriveKey(key, true)}
            onPointerUp={() => setDriveKey(key, false)}
            onPointerLeave={() => setDriveKey(key, false)}
            onPointerCancel={() => setDriveKey(key, false)}
            className={`px-2.5 py-1.5 border text-[10px] font-bold select-none touch-none cursor-pointer ${
              keys[key]
                ? "bg-signal text-canvas border-signal"
                : "bg-canvas text-ink border-line-hi"
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={keys.gripClosed}
          onClick={toggleGrip}
          className={`px-2.5 py-1.5 border text-[10px] font-bold cursor-pointer ${
            keys.gripClosed ? "bg-ok text-canvas border-ok" : "bg-canvas text-cyan border-cyan"
          }`}
        >
          {keys.gripClosed ? `GRIP: ${closedDeg}° CLOSED` : "GRIP: 90° OPEN"}
        </button>
      </div>
    </div>
  );
}
