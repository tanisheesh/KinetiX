"use client";

import { useEffect, useState } from "react";

export type HealthState = "checking" | "ok" | "degraded";

const TIMEOUT_MS = 5000;

const isHealthy = (data: unknown) =>
  typeof data === "object" && data !== null && "status" in data && data.status === "ok";

/** Asks the health endpoint once per page load. No answer in time counts as degraded. */
export function useHealth(endpoint: string): HealthState {
  const [health, setHealth] = useState<HealthState>("checking");

  useEffect(() => {
    let isMounted = true;
    const check = async () => {
      let next: HealthState = "degraded";
      try {
        const res = await fetch(endpoint, {
          cache: "no-store",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (res.ok && isHealthy(await res.json())) next = "ok";
      } catch (error) {
        console.warn("Health check failed", error);
      }
      if (isMounted) setHealth(next);
    };
    void check();
    return () => {
      isMounted = false;
    };
  }, [endpoint]);

  return health;
}
