import type { TemplateModule } from "../../templateModule";
import { ZineHome, ZineShell } from "./Zine";

/** Zine (v2 · 10A): a photocopied newspaper; projects are the stories. */
export const zineTemplate: TemplateModule = {
  Shell: ZineShell,
  Home: ZineHome,
};
