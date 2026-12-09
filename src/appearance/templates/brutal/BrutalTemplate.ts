import type { TemplateModule } from "../../templateModule";
import { BrutalHome, BrutalShell } from "./Brutal";

/** Neo-Brutal (v1 · 10): thick borders, hard shadows, a marquee and loud highlights. */
export const brutalTemplate: TemplateModule = { Shell: BrutalShell, Home: BrutalHome };
