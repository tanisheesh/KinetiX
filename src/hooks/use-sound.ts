"use client";

import { useEffect, useState } from "react";
import { soundEngine } from "@/lib/sound-engine";

/** Sound switch. Browsers only allow audio after the first click or key press. */
export function useSound() {
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    if (!soundOn) return;
    const unlock = () => {
      if (!soundEngine.isEnabled()) soundEngine.setEnabled(true);
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [soundOn]);

  const toggleSound = () => {
    soundEngine.setEnabled(!soundOn);
    setSoundOn(!soundOn);
  };
  return { soundOn, toggleSound };
}
