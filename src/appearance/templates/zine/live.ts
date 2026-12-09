import { createContext, useContext } from "react";

import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useVisitorContext } from "../../../hooks/useVisitorContext";

/** The live numbers the Zine and Receipt layouts print, measured once per page by the Shell
 * (one health poll and one context request, however many places show them). */
export interface PrintedLive {
  /** The latest round trip to GET /health in this browser, or null. */
  ms: number | null;
  /** "3 ms", "checking…" or "offline". */
  api: string;
  samples: number[];
  /** "HH:MM" in Kathmandu. */
  clock: string | null;
  city: string | null;
  weather: string | null;
  /** Shared working hours, e.g. "3.5". */
  overlap: string | null;
}

const EMPTY: PrintedLive = {
  ms: null,
  api: "checking…",
  samples: [],
  clock: null,
  city: null,
  weather: null,
  overlap: null,
};

export const PrintedLiveContext = createContext<PrintedLive>(EMPTY);

/** Measures the live numbers (call once, in the Shell). */
export function useMeasureLive(): PrintedLive {
  const health = useApiHealth();
  const clock = useClock("Asia/Kathmandu");
  const visitor = useVisitorContext();
  const data = visitor.status === "ready" ? visitor.data : null;
  const ms = health.samples.at(-1) ?? null;
  const overlap = data?.timezone_overlap_hours;
  return {
    ms,
    api:
      health.status === "checking"
        ? "checking…"
        : health.status === "offline"
          ? "offline"
          : ms !== null
            ? `${ms} ms`
            : "online",
    samples: health.samples,
    clock,
    city: data?.city ?? null,
    weather: data?.weather?.description ?? null,
    overlap:
      overlap === null || overlap === undefined
        ? null
        : String(Math.round(overlap * 10) / 10),
  };
}

/** Reads what the Shell measured. */
export function usePrintedLive(): PrintedLive {
  return useContext(PrintedLiveContext);
}
