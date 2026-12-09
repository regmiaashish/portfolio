import { type PropsWithChildren, useEffect, useLayoutEffect, useMemo, useState } from "react";

import { useContent } from "../hooks/useContent";
import { AppearanceContext } from "./appearance";
import { loadedTemplate, loadTemplate } from "./modules";
import { paletteScheme, paletteTokens } from "./paletteTokens";
import { isPreviewPaletteMessage } from "./previewMessage";
import { type Appearance, type Palette, paletteById, previewFromSearch, type TemplateId } from "./registry";
import { FIRST_VISIT_WAIT_MS, resolveAppearance } from "./resolveAppearance";
import { TemplateContext, type TemplateModule } from "./templateModule";
import styles from "./Appearance.module.css";

/**
 * The palette's tokens as a `:root { … }` rule in a constructed stylesheet (CSSOM, so the
 * CSP's style-src 'self' allows it). It cascades after tokens.css, and a template's own
 * `:root[data-template="…"]` rules are more specific, so templates can still override any
 * token. Inline custom properties on <html> are the fallback (jsdom, very old browsers).
 */
function applyTokens(tokens: Record<string, string>): () => void {
  const entries = Object.entries(tokens);
  if (entries.length === 0) return () => {};
  const supportsSheets =
    typeof CSSStyleSheet === "function" && "replaceSync" in CSSStyleSheet.prototype && "adoptedStyleSheets" in document;
  if (supportsSheets) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`:root{${entries.map(([name, value]) => `${name}:${value}`).join(";")}}`);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
    };
  }
  const root = document.documentElement;
  for (const [name, value] of entries) root.style.setProperty(name, value);
  return () => entries.forEach(([name]) => root.style.removeProperty(name));
}

/** Read by the pre-paint script in index.html; keep the key and shape in sync with it. */
export const PAINT_STORAGE_KEY = "appearance-paint";

function rememberPaint(palette: Palette | null): void {
  try {
    if (palette) {
      window.localStorage.setItem(PAINT_STORAGE_KEY, JSON.stringify({ bg: palette.c60, fg: palette.on60 }));
    } else {
      window.localStorage.removeItem(PAINT_STORAGE_KEY);
    }
  } catch {
    // Storage blocked: the page just paints the default background for a moment.
  }
}

function applyToDocument({ template, palette }: Appearance, isPreview: boolean): () => void {
  const root = document.documentElement;
  // The pre-paint script's guesses give way to the real tokens.
  root.style.removeProperty("--color-bg");
  root.style.removeProperty("--color-text");
  root.dataset.template = template;
  root.dataset.palette = palette;
  const chosen = paletteById(palette);
  const removeTokens = applyTokens(paletteTokens(chosen));
  if (!isPreview) rememberPaint(palette === "marigold" ? null : chosen);
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const previousThemeColor = themeColor?.content;
  if (themeColor) themeColor.content = paletteById(palette).c60;
  // Leaving the public site (the admin) restores the original look.
  return () => {
    delete root.dataset.template;
    delete root.dataset.palette;
    removeTokens();
    if (themeColor && previousThemeColor) themeColor.content = previousThemeColor;
  };
}

/** The template's module, or null while its chunk is still on the way. */
function useTemplateModule(id: TemplateId | undefined): TemplateModule | null {
  const ready = id ? loadedTemplate(id) : undefined;
  const [, setArrived] = useState(0);
  useEffect(() => {
    if (!id || ready) return;
    let live = true;
    // Once loaded, loadedTemplate() answers synchronously; re-render to pick it up.
    void loadTemplate(id).then(() => live && setArrived((n) => n + 1));
    return () => {
      live = false;
    };
  }, [id, ready]);
  return ready ?? null;
}

/**
 * Decides the template and palette once per page load (see resolveAppearance), applies the
 * palette's tokens and `data-template` / `data-palette` to <html>, and loads the template.
 */
export function AppearanceProvider({ children, waitMs = FIRST_VISIT_WAIT_MS }: PropsWithChildren<{ waitMs?: number }>) {
  const { content, source, settled } = useContent();
  const [preview] = useState(() => previewFromSearch(window.location.search));
  const [timedOut, setTimedOut] = useState(waitMs <= 0);
  const [chosen, setChosen] = useState<Appearance | null>(null);

  // Decide once, then keep it for the rest of the visit (adjusting state while rendering).
  const decided =
    chosen ??
    resolveAppearance({ preview, source, contentAppearance: content.appearance, settled, timedOut });
  if (chosen === null && decided !== null) setChosen(decided);

  useEffect(() => {
    if (decided || timedOut) return;
    const timer = window.setTimeout(() => setTimedOut(true), waitMs);
    return () => window.clearTimeout(timer);
  }, [decided, timedOut, waitMs]);

  // A preview framed by the admin's Appearance tab follows its palette picker.
  useEffect(() => {
    if (!preview || window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (!isPreviewPaletteMessage(event.data)) return;
      const { palette } = event.data;
      setChosen((current) => (current && current.palette !== palette ? { ...current, palette } : current));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [preview]);

  useLayoutEffect(() => (decided ? applyToDocument(decided, preview !== null) : undefined), [decided, preview]);

  const value = useMemo(() => {
    if (!decided) return null;
    const palette = paletteById(decided.palette);
    return { appearance: decided, palette, scheme: paletteScheme(palette), preview: preview !== null };
  }, [decided, preview]);

  const module = useTemplateModule(decided?.template);

  if (!value || !module) return <div className={styles.waiting} aria-busy="true" aria-label="Loading" />;

  return (
    <AppearanceContext.Provider value={value}>
      <TemplateContext.Provider value={module}>{children}</TemplateContext.Provider>
    </AppearanceContext.Provider>
  );
}
