import type { TemplateModule } from "../../templateModule";
import { BentoHome, BentoShell } from "./Bento";

/** Bento (v1 · 5): the home page is one grid of tiles in the second colour. */
export const bentoTemplate: TemplateModule = { Shell: BentoShell, Home: BentoHome };
