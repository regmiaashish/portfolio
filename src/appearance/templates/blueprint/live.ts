import { createContext, useContext } from "react";

import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useVisitorContext } from "../../../hooks/useVisitorContext";

export interface BlueprintLive {
  /** The last round trip to GET /health in ms, or null (checking/offline). */
  ping: number | null;
  apiStatus: "checking" | "online" | "offline";
  samples: number[];
  clock: string | null;
  city: string | null;
  weather: string | null;
  overlap: string | null;
}

/** The real live numbers, measured once by the shell (one health poll, one context request)
 * and shared with the home page through context. */
export function useBlueprintLiveSource(): BlueprintLive {
  const health = useApiHealth();
  const clock = useClock("Asia/Kathmandu");
  const visitor = useVisitorContext();
  const data = visitor.status === "ready" ? visitor.data : null;
  const overlap = data?.timezone_overlap_hours;
  return {
    ping: health.status === "online" ? (health.samples.at(-1) ?? null) : null,
    apiStatus: health.status,
    samples: health.samples,
    clock,
    city: data?.city ?? null,
    weather: data?.weather?.description ?? null,
    overlap: overlap === null || overlap === undefined ? null : String(Math.round(overlap * 10) / 10),
  };
}

const EMPTY: BlueprintLive = {
  ping: null,
  apiStatus: "checking",
  samples: [],
  clock: null,
  city: null,
  weather: null,
  overlap: null,
};

export const BlueprintLiveContext = createContext<BlueprintLive>(EMPTY);

export function useBlueprintLive(): BlueprintLive {
  return useContext(BlueprintLiveContext);
}
