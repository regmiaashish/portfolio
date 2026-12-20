import { type Appearance, DEFAULT_APPEARANCE, toAppearance } from "./registry";

/** How long a page load waits for the admin's current choice before falling back (to the
 * visitor's cached look, or the default on a first visit). Zero in unit tests, which decide
 * straight away (resolveAppearance is tested on its own). */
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
 * Which look to show, or null to keep waiting.
 *
 * The look is decided once per page load and then kept: switching template under a visitor
 * who is already reading would rebuild the whole page. So every page load waits briefly for
 * the API, and a look the admin just changed shows on the next visit, not the one after:
 * - when the API answers in time, its look wins;
 * - when it's slow or down, a returning visitor gets the look from their cached content and a
 *   first visitor gets the default.
 */
export function resolveAppearance(inputs: AppearanceInputs): Appearance | null {
  if (inputs.preview) return inputs.preview;
  const lookOf = (value: unknown) => toAppearance(value) ?? DEFAULT_APPEARANCE;
  if (inputs.source === "api") return lookOf(inputs.contentAppearance);
  if (!inputs.settled && !inputs.timedOut) return null;
  return inputs.source === "cache" ? lookOf(inputs.contentAppearance) : DEFAULT_APPEARANCE;
}
