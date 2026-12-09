import type { TemplateModule } from "../../templateModule";
import { SystemHome, SystemShell } from "./System";

/** System 1-bit (v2 · 9A): a monochrome desktop with a menu bar, windows and a terminal. */
export const systemTemplate: TemplateModule = { Shell: SystemShell, Home: SystemHome };
