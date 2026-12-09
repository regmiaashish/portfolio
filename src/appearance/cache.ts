import { CONTENT_CACHE_KEY } from "../app/ContentProvider";
import { REVALIDATE_FOR_MS, REVALIDATE_UNTIL_KEY } from "../lib/contentRevalidate";
import type { Appearance } from "./registry";

/**
 * After the admin saves a new look, write it into this browser's cached content, so the
 * admin's next visit to the public site already shows it (visitors get it from the API).
 */
export function rememberAppearance(appearance: Appearance): void {
  try {
    window.localStorage.setItem(REVALIDATE_UNTIL_KEY, String(Date.now() + REVALIDATE_FOR_MS));
    const raw = window.localStorage.getItem(CONTENT_CACHE_KEY);
    if (!raw) return;
    const cached: unknown = JSON.parse(raw);
    if (typeof cached !== "object" || cached === null) return;
    window.localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify({ ...cached, appearance }));
  } catch {
    // Storage blocked or corrupt: the API delivers it on the next visit anyway.
  }
}
