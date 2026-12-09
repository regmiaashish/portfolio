import { createContext, useContext, type ComponentType, type ReactNode } from "react";

/** What a template provides. Inner pages (work, pitch, about…) are shared and restyled by
 * the template's tokens; the shell (header, footer) and the home page are its own. */
export interface TemplateModule {
  /** Wraps every public page. `children` is the <main> element. */
  Shell: ComponentType<{ children: ReactNode }>;
  /** The home page body (the route still handles legacy #anchors and page meta). */
  Home: ComponentType;
  /** Console speaks like a terminal ("$ cd ~/work", "agents.pipeline"); every other template
   * uses plain words on the shared inner pages. */
  terminal?: boolean;
}

export const TemplateContext = createContext<TemplateModule | null>(null);

export function useTemplate(): TemplateModule {
  const value = useContext(TemplateContext);
  if (!value) throw new Error("useTemplate must be used inside <AppearanceProvider>");
  return value;
}
