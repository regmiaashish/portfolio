import { contrast, isDark, mix, readable, readableOnAll } from "./color";
import type { Palette } from "./registry";

/**
 * Every colour token the site uses (src/styles/tokens.css), derived from a 60 · 30 · 10
 * palette. Text and control colours go through `readable()`, so each pair the UI relies on
 * meets WCAG AA (4.5:1 text, 3:1 UI) whatever the palette; paletteTokens.test.ts checks it.
 *
 * "marigold" returns {} on purpose: the original design keeps its hand-tuned tokens.css.
 */
export function paletteTokens(p: Palette): Record<string, string> {
  if (p.id === "marigold") return {};
  const dark = isDark(p.c60);
  const surface = dark ? mix(p.c60, "#ffffff", 0.06) : mix(p.c60, "#ffffff", 0.5);
  const sunken = mix(p.c60, p.on60, dark ? 0.1 : 0.07);
  const text = readable(p.on60, sunken, 7);
  const muted = readable(mix(p.on60, p.c60, 0.3), sunken, 4.5);
  const accentContrast = readable(p.on10, mix(p.c10, p.on60, 0.12), 4.5);
  const accentAsUi = contrast(p.c10, p.c60) >= 3 && contrast(p.c10, surface) >= 3;
  const surfaces = [p.c60, surface, sunken];
  const ui = (preferred: string) => readableOnAll(preferred, surfaces, 3);
  const linkBase = contrast(p.c10, p.c60) >= 4.5 && contrast(p.c10, surface) >= 4.5 ? p.c10 : p.on60;
  const ok = dark ? "#3cc48e" : "#157552";
  const err = dark ? "#f07a7a" : "#b42f2f";
  const textOn = (preferred: string) => readableOnAll(preferred, surfaces, 4.5);

  return {
    "--c60": p.c60,
    "--c30": p.c30,
    "--c10": p.c10,
    "--on60": p.on60,
    "--on30": p.on30,
    "--on10": p.on10,
    "--on30-muted": readable(mix(p.on30, p.c30, 0.3), p.c30, 4.5),
    // The second colour used as large display text (headings, big numbers) on the page.
    "--c30-text": readableOnAll(p.c30, surfaces, 3),
    // The accent as large display text on the second colour (an LED board, a dark tile).
    "--c10-on30": readable(p.c10, p.c30, 3),
    // Hairlines on the second colour (decorative, like --color-border on the page).
    "--ln30": mix(p.c30, p.on30, 0.22),
    "--color-bg": p.c60,
    "--color-surface": surface,
    "--color-surface-sunken": sunken,
    "--color-text": text,
    "--color-text-muted": muted,
    "--color-border": mix(p.c60, p.on60, 0.2),
    "--color-border-strong": ui(mix(p.c60, p.on60, 0.55)),
    "--color-accent": p.c10,
    "--color-accent-contrast": accentContrast,
    "--color-accent-hover": mix(p.c10, p.on60, 0.12),
    "--color-focus": ui(accentAsUi ? p.c10 : p.on60),
    "--color-live": ui(accentAsUi ? p.c10 : p.on60),
    "--color-link": textOn(linkBase),
    "--color-signal": ui(p.c10),
    "--color-ok": ui(ok),
    "--color-ok-text": textOn(ok),
    "--color-err": ui(err),
    "--color-err-text": textOn(err),
    "--color-panel": surface,
    "--color-panel-header": sunken,
    "--color-panel-border": mix(p.c60, p.on60, 0.2),
    "--color-telemetry": muted,
    "--color-grid": `${p.on60}12`,
    "--color-glow": `${p.c10}24`,
    "--color-glow-signal": `${p.c10}14`,
  };
}

/** "light" or "dark", for third-party widgets (Turnstile) and the browser chrome. */
export const paletteScheme = (p: Palette): "light" | "dark" => (isDark(p.c60) ? "dark" : "light");
