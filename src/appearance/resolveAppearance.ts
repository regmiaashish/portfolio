import { type Appearance, DEFAULT_APPEARANCE, toAppearance } from "./registry";

/** How long a first visitor waits for the admin's choice before seeing the default look.
 * Zero in unit tests, which render the default straight away (resolveAppearance is tested
 * on its own). */
export const FIRST_VISIT_WAIT_MS = import.meta.env.MODE === "test" ? 0 : 1500;

export interface AppearanceInputs {
  /** From the admin's ?preview= link: always wins. */
  preview: Appearance | null;
  /** Where the content on screen came from (see ContentProvider). */
  source: "snapshot" | "cache" | "api";
  /** The content's appearance (missing in caches written before Phase 11). */
  contentAppearance: unknown;
  /** The API answered or failed. */
  settled: boolean;
  /** The first-visit wait is over. */
  timedOut: boolean;
}

/**
 * Which look to show, or null to keep waiting (first visit only).
 *
 * The look is decided once per page load and then kept: switching template under a visitor
 * who is already reading would rebuild the whole page. So:
 * - a returning visitor gets the look from their cached content straight away; if the admin
 *   changed it since, the new one arrives with the API response and shows on the next visit;
 * - a first visitor has no cache, so the site waits briefly for the API and shows the admin's
 *   choice from the start, falling back to the default if the API is slow or down.
 */
export function resolveAppearance(inputs: AppearanceInputs): Appearance | null {
  if (inputs.preview) return inputs.preview;
  if (inputs.source !== "snapshot") return toAppearance(inputs.contentAppearance) ?? DEFAULT_APPEARANCE;
  if (inputs.settled || inputs.timedOut) return DEFAULT_APPEARANCE;
  return null;
}
