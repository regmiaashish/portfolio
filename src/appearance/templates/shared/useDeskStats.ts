import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useVisitorContext } from "../../../hooks/useVisitorContext";
import type { LiveStats } from "./useLiveStats";

export interface DeskStats extends LiveStats {
  /** The last successful round trip in ms, or null. */
  ms: number | null;
  /** The visitor's weather, e.g. "light rain", or null. */
  weather: string | null;
  /** The visitor's UTC offset in minutes, or null when unknown. */
  offset: number | null;
}

/** `useLiveStats` plus the bits the desktop templates show: weather and the visitor's offset. */
export function useDeskStats(): DeskStats {
  const health = useApiHealth();
  const clock = useClock("Asia/Kathmandu");
  const visitor = useVisitorContext();
  const ms = health.samples.at(-1) ?? null;
  const data = visitor.status === "ready" ? visitor.data : null;
  const overlap = data?.timezone_overlap_hours;
  return {
    api:
      health.status === "checking"
        ? "checking…"
        : health.status === "offline"
          ? "offline"
          : ms !== null
            ? `${ms} ms`
            : "online",
    apiStatus: health.status,
    samples: health.samples,
    ms: health.status === "online" ? ms : null,
    clock,
    city: data?.city ?? null,
    overlap: overlap === null || overlap === undefined ? null : String(Math.round(overlap * 10) / 10),
    weather: data?.weather?.description ?? null,
    offset: data?.utc_offset_minutes ?? null,
  };
}
