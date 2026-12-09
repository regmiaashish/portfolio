import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useVisitorContext } from "../../../hooks/useVisitorContext";

export interface EditorialLive {
  /** The last round trip to GET /health in ms, or null (checking/offline). */
  ping: number | null;
  apiStatus: "checking" | "online" | "offline";
  samples: number[];
  clock: string | null;
  city: string | null;
  /** "light rain", from the visitor's context. */
  weather: string | null;
  overlap: string | null;
}

/** The real live numbers (like shared/useLiveStats) plus the visitor's weather, from one
 * /api/v1/context request. */
export function useEditorialLive(): EditorialLive {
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
