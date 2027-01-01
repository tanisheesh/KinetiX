"use client";

import { useEffect, useState } from "react";

type CopyState = "idle" | "copied" | "failed";

const RESET_MS = 1800;

/** Copies text and reports the result; browsers can refuse clipboard access. */
export function useCopy() {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), RESET_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch (error) {
      console.warn("Clipboard write was refused", error);
      setState("failed");
    }
  };
  return { state, copy };
}
