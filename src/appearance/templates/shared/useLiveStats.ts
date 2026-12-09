import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useVisitorContext } from "../../../hooks/useVisitorContext";

const MY_TIMEZONE = "Asia/Kathmandu";

export interface LiveStats {
  /** "42 ms", "checking…" or "offline": measured in this browser against GET /health. */
  api: string;
  apiStatus: "checking" | "online" | "offline";
  samples: number[];
  /** The time in Kathmandu, e.g. "15:51" (null until the first tick). */
  clock: string | null;
  /** The visitor's city from the Context Engine, or null. */
  city: string | null;
  /** Working hours shared with the visitor, e.g. "3.5" (null when unknown). */
  overlap: string | null;
}

/** The real, live numbers every template shows somewhere (no made-up stats). */
export function useLiveStats(): LiveStats {
  const health = useApiHealth();
  const clock = useClock(MY_TIMEZONE);
  const visitor = useVisitorContext();
  const latest = health.samples.at(-1);
  const data = visitor.status === "ready" ? visitor.data : null;
  const overlap = data?.timezone_overlap_hours;
  return {
    api:
      health.status === "checking"
        ? "checking…"
        : health.status === "offline"
          ? "offline"
          : latest !== undefined
            ? `${latest} ms`
            : "online",
    apiStatus: health.status,
    samples: health.samples,
    clock,
    city: data?.city ?? null,
    overlap: overlap === null || overlap === undefined ? null : String(Math.round(overlap * 10) / 10),
  };
}
