import type { TemplateModule } from "../../templateModule";
import { PastelHome, PastelShell } from "./Pastel";

/** Pastel Desk (v2 · 9C): a hand-made desktop with a polaroid, a sticky note and a dock. */
export const pastelTemplate: TemplateModule = { Shell: PastelShell, Home: PastelHome };
