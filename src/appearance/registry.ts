/**
 * The looks the admin can choose for the public site (Phase 11). Keep the ids in sync with
 * `TemplateName` / `PaletteName` in the backend (src/schemas/content_schema.py); the generated
 * API types enforce it at compile time.
 */
import type { components } from "../lib/api-types";

export type Appearance = components["schemas"]["AppearanceOut"];
export type TemplateId = Appearance["template"];
export type PaletteId = Appearance["palette"];

export const DEFAULT_APPEARANCE: Appearance = { template: "console", palette: "marigold" };

/** A 60 · 30 · 10 palette: main surface, second colour, accent, and the text on each. */
export interface Palette {
  id: PaletteId;
  /** Names of the 60, 30 and 10 colours, as shown in the admin dropdown. */
  names: [string, string, string];
  c60: string;
  c30: string;
  c10: string;
  on60: string;
  on30: string;
  on10: string;
}

export const PALETTES: readonly Palette[] = [
  { id: "marigold", names: ["Snow", "Ink Navy", "Marigold"], c60: "#f4f6f8", c30: "#0f1e33", c10: "#e8a317", on60: "#0f1e33", on30: "#f4f6f8", on10: "#0f1e33" },
  { id: "onebit", names: ["Paper", "Ink", "Klein Blue"], c60: "#efede6", c30: "#141414", c10: "#2340ff", on60: "#141414", on30: "#efede6", on10: "#ffffff" },
  { id: "putty", names: ["Putty", "Slate", "Signal Red"], c60: "#cfc8b4", c30: "#26323d", c10: "#c9381f", on60: "#1c1c1c", on30: "#f1eee6", on10: "#ffffff" },
  { id: "lavender", names: ["Lavender", "Ivory", "Coral"], c60: "#cfc8f3", c30: "#fffdf6", c10: "#ff6b4a", on60: "#1b1736", on30: "#1b1736", on10: "#1b1736" },
  { id: "newsprint", names: ["Newsprint", "Black", "Tomato"], c60: "#ece8df", c30: "#131313", c10: "#ff4a1c", on60: "#131313", on30: "#ece8df", on10: "#131313" },
  { id: "receipt", names: ["Receipt Paper", "Ink", "Highlighter"], c60: "#f3f0e8", c30: "#1a1a1a", c10: "#f7e733", on60: "#1a1a1a", on30: "#f3f0e8", on10: "#1a1a1a" },
  { id: "tomato", names: ["Cream", "Jet Black", "Tomato"], c60: "#fff4d6", c30: "#111111", c10: "#ff4f2e", on60: "#111111", on30: "#fff4d6", on10: "#111111" },
  { id: "mellow", names: ["Butter Cream", "Forest Green", "Hot Pink"], c60: "#f5ebd7", c30: "#1e3b2f", c10: "#ff3ea5", on60: "#1e3b2f", on30: "#f5ebd7", on10: "#1e3b2f" },
  { id: "cobalt", names: ["Cobalt Blue", "Snow White", "Acid Lime"], c60: "#2b4bf2", c30: "#f6f4ee", c10: "#d4ff3a", on60: "#f6f4ee", on30: "#2b4bf2", on10: "#111111" },
  { id: "midnight", names: ["Midnight Black", "Electric Blue", "Sunset Orange"], c60: "#0b0d12", c30: "#2e68fc", c10: "#ff7a1a", on60: "#f2f4f8", on30: "#ffffff", on10: "#1a0b00" },
  // From the v1 options page, for the templates designed with them.
  { id: "graphite", names: ["Charcoal", "Graphite", "Acid Lime"], c60: "#0e0f11", c30: "#1d2025", c10: "#c6ff3d", on60: "#f2f2f0", on30: "#f2f2f0", on10: "#0e0f11" },
  { id: "phosphor", names: ["Terminal Black", "Moss", "Amber"], c60: "#070a08", c30: "#12301f", c10: "#ffb000", on60: "#8cffb0", on30: "#c8ffd8", on10: "#070a08" },
  { id: "blueprint", names: ["Blueprint Blue", "Chalk White", "Signal Yellow"], c60: "#0d3b78", c30: "#e8f1ff", c10: "#ffd166", on60: "#e8f1ff", on30: "#0d3b78", on10: "#0d3b78" },
  { id: "terracotta", names: ["Oat Paper", "Espresso", "Terracotta"], c60: "#f3eadb", c30: "#2a1d14", c10: "#c2553a", on60: "#2a1d14", on30: "#f3eadb", on10: "#ffffff" },
];

export interface TemplateInfo {
  id: TemplateId;
  name: string;
  /** Where it came from in ~/Desktop/frontend_UI options. */
  origin: string;
  blurb: string;
  /** The palette it was designed with; the admin suggests it but any palette works. */
  suggestedPalette: PaletteId;
}

export const TEMPLATES: readonly TemplateInfo[] = [
  { id: "console", name: "Console", origin: "current site", blurb: "The original design: a live engineering console with a status bar and project windows.", suggestedPalette: "marigold" },
  // v1: the first ten options (~/Desktop/frontend_UI options/v1-first-10-options.html).
  { id: "calm", name: "Calm & Fizzy", origin: "v1 · 1", blurb: "Serif headlines, a big arch holding the live API “can”, and a dark project band. Calm, with one pink pop.", suggestedPalette: "mellow" },
  { id: "festival", name: "Festival Poster", origin: "v1 · 2", blurb: "Giant condensed type on a full-bleed colour, a sticker and marquee, projects as a festival “lineup”.", suggestedPalette: "cobalt" },
  { id: "launch", name: "Product Launch", origin: "v1 · 3", blurb: "Clean SaaS landing: “New” pill, italic-serif word, a bright CTA, and an app window showing the live pipeline.", suggestedPalette: "midnight" },
  { id: "swiss", name: "Swiss Index", origin: "v1 · 4", blurb: "International typographic style: huge type, strict grid, a numbered index of work.", suggestedPalette: "marigold" },
  { id: "bento", name: "Bento", origin: "v1 · 5", blurb: "Dark bento grid: every fact is a tile. The accent is only on the CTA, the live chart and the hire tile.", suggestedPalette: "graphite" },
  { id: "terminal", name: "Terminal", origin: "v1 · 6", blurb: "A shell session with a file-explorer sidebar. The accent is only the prompt, the cursor and the run button.", suggestedPalette: "phosphor" },
  { id: "blueprint", name: "Blueprint", origin: "v1 · 7", blurb: "An engineering drawing: animated architecture diagram, projects as spec sheets, skills as a parts list.", suggestedPalette: "blueprint" },
  { id: "editorial", name: "Editorial", origin: "v1 · 8", blurb: "A warm magazine: masthead, serif headlines, drop cap, numbered “selected works”, and a dark letters section.", suggestedPalette: "terracotta" },
  { id: "desktop", name: "Desktop OS", origin: "v1 · 9", blurb: "Your portfolio as a playful retro desktop: draggable windows, desktop icons and a taskbar.", suggestedPalette: "lavender" },
  { id: "brutal", name: "Neo-Brutal", origin: "v1 · 10", blurb: "Thick borders, hard shadows, a black marquee and tomato highlights. Loud, but still only three colours.", suggestedPalette: "tomato" },
  // v2: the six refined options (~/Desktop/frontend_UI options/index.html).
  { id: "system", name: "System 1-bit", origin: "v2 · 9A", blurb: "A monochrome classic desktop with a dithered portrait, a list-view projects folder and draggable windows.", suggestedPalette: "onebit" },
  { id: "workstation", name: "Workstation", origin: "v2 · 9B", blurb: "A bevelled engineering workstation: a tabbed welcome window, an explorer with a details pane, a live line chart and a taskbar.", suggestedPalette: "putty" },
  { id: "pastel", name: "Pastel Desk", origin: "v2 · 9C", blurb: "A softer, hand-made desktop: taped polaroid, handwritten sticky note, a latency widget and a dock.", suggestedPalette: "lavender" },
  { id: "zine", name: "Zine", origin: "v2 · 10A", blurb: "A photocopied backend zine: newsprint grain, a taped xerox portrait, projects as newspaper stories, a classified ad.", suggestedPalette: "newsprint" },
  { id: "receipt", name: "Receipt", origin: "v2 · 10B", blurb: "Condensed type, a thermal-printer receipt of the stack, projects as torn-off case tickets and an LED board.", suggestedPalette: "receipt" },
  { id: "blocks", name: "Blocks", origin: "v2 · 10C", blurb: "Neo-brutal, rebuilt: asymmetric grid, outlined surname, a duotone portrait, projects as full-width rows.", suggestedPalette: "tomato" },
];

export const paletteById = (id: PaletteId): Palette =>
  PALETTES.find((palette) => palette.id === id) ?? PALETTES[0];

export const templateById = (id: TemplateId): TemplateInfo =>
  TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];

export const paletteLabel = (palette: Palette): string => palette.names.join(" / ");

const TEMPLATE_IDS = new Set<string>(TEMPLATES.map((t) => t.id));
const PALETTE_IDS = new Set<string>(PALETTES.map((p) => p.id));

/** A valid appearance from untrusted input (old cache, URL), or null. */
export function toAppearance(value: unknown): Appearance | null {
  if (typeof value !== "object" || value === null) return null;
  const { template, palette } = value as Record<string, unknown>;
  if (typeof template !== "string" || !TEMPLATE_IDS.has(template)) return null;
  if (typeof palette !== "string" || !PALETTE_IDS.has(palette)) return null;
  return { template: template as TemplateId, palette: palette as PaletteId };
}

/** `?preview=blocks.tomato` (the admin's "Preview" link) as an appearance, or null. */
export function previewFromSearch(search: string): Appearance | null {
  const raw = new URLSearchParams(search).get("preview");
  if (!raw) return null;
  const [template, palette] = raw.split(".");
  return toAppearance({ template, palette });
}

export const previewHref = ({ template, palette }: Appearance): string =>
  `/?preview=${template}.${palette}`;
