import { PALETTES, type PaletteId } from "./registry";

/**
 * The admin's Appearance tab shows each template in a same-origin <iframe> preview and
 * repaints them all when the palette changes, by posting this message (no reload).
 */
export const PREVIEW_PALETTE_MESSAGE = "appearance:preview-palette";

export interface PreviewPaletteMessage {
  type: typeof PREVIEW_PALETTE_MESSAGE;
  palette: PaletteId;
}

export function isPreviewPaletteMessage(data: unknown): data is PreviewPaletteMessage {
  if (typeof data !== "object" || data === null) return false;
  const { type, palette } = data as Record<string, unknown>;
  return type === PREVIEW_PALETTE_MESSAGE && PALETTES.some((p) => p.id === palette);
}

/** Asks a preview frame to switch palette. Same origin only. */
export function postPreviewPalette(frame: HTMLIFrameElement | null, palette: PaletteId): void {
  const message: PreviewPaletteMessage = { type: PREVIEW_PALETTE_MESSAGE, palette };
  frame?.contentWindow?.postMessage(message, window.location.origin);
}
