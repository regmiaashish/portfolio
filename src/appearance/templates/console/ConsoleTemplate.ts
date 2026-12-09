import type { TemplateModule } from "../../templateModule";
import { ConsoleHome, ConsoleShell } from "./Console";

/** The original design (Phases 2–7): a live engineering console. The default template. */
export const consoleTemplate: TemplateModule = { Shell: ConsoleShell, Home: ConsoleHome, terminal: true };
