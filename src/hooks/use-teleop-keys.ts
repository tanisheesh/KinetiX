"use client";

import { useEffect, useState } from "react";
import type { ManualKeys } from "@/lib/sim/types";

export type DriveKey = "w" | "a" | "s" | "d";

const RELEASED: ManualKeys = { w: false, a: false, s: false, d: false, gripClosed: false };

const isDriveKey = (key: string): key is DriveKey => ["w", "a", "s", "d"].includes(key);

const isTextEntry = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.matches("input, textarea, select");

const isControl = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.closest("button, a") !== null;

/** Tracks held W/A/S/D keys and the gripper toggle while teleop is active. */
export function useTeleopKeys(active: boolean) {
  const [keys, setKeys] = useState(RELEASED);

  const setDriveKey = (key: DriveKey, pressed: boolean) =>
    setKeys((prev) => ({ ...prev, [key]: pressed }));
  const toggleGrip = () => setKeys((prev) => ({ ...prev, gripClosed: !prev.gripClosed }));

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextEntry(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (isDriveKey(key)) setKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
      // Space keeps its normal meaning on a focused button or link.
      if (e.code !== "Space" || e.repeat || isControl(e.target)) return;
      e.preventDefault();
      setKeys((prev) => ({ ...prev, gripClosed: !prev.gripClosed }));
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (isDriveKey(key)) setKeys((prev) => ({ ...prev, [key]: false }));
    };
    // A key released outside the window never fires keyup here.
    const onBlur = () => setKeys((prev) => ({ ...RELEASED, gripClosed: prev.gripClosed }));
    // Drop focus after a mouse click so Space goes to the gripper, not the clicked button.
    const onClick = (e: MouseEvent) => {
      const focused = document.activeElement;
      if (e.detail > 0 && focused instanceof HTMLElement && isControl(focused)) focused.blur();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("click", onClick);
      setKeys(RELEASED);
    };
  }, [active]);

  return { keys, setDriveKey, toggleGrip };
}
