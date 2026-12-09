/** Until this time (ms), this browser revalidates GET /content instead of using its HTTP
 * cache (max-age=60), so a stale copy can't undo a look the admin just saved. */
export const REVALIDATE_UNTIL_KEY = "content-revalidate-until";
export const REVALIDATE_FOR_MS = 2 * 60_000;

/** True while this browser should skip its HTTP cache for GET /content. */
export function mustRevalidateContent(): boolean {
  try {
    return Number(window.localStorage.getItem(REVALIDATE_UNTIL_KEY) ?? 0) > Date.now();
  } catch {
    return false;
  }
}
