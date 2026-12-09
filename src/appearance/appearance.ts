import { createContext, useContext } from "react";

import { paletteScheme } from "./paletteTokens";
import { type Appearance, DEFAULT_APPEARANCE, type Palette, paletteById } from "./registry";

export interface AppearanceValue {
  appearance: Appearance;
  palette: Palette;
  /** Light or dark, for widgets that only know those two (Turnstile). */
  scheme: "light" | "dark";
  /** True when the admin's ?preview= link chose it, not the saved setting. */
  preview: boolean;
}

const defaultPalette = paletteById(DEFAULT_APPEARANCE.palette);

export const AppearanceContext = createContext<AppearanceValue>({
  appearance: DEFAULT_APPEARANCE,
  palette: defaultPalette,
  scheme: paletteScheme(defaultPalette),
  preview: false,
});

/** The template and palette the public site is showing. Outside the site: the defaults. */
export function useAppearance(): AppearanceValue {
  return useContext(AppearanceContext);
}
