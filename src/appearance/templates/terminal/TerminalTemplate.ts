import type { TemplateModule } from "../../templateModule";
import { TerminalHome, TerminalShell } from "./Terminal";

/** Terminal (v1 · 6): a shell session with a file-explorer sidebar. Speaks like a terminal on
 * the shared inner pages too. */
export const terminalTemplate: TemplateModule = { Shell: TerminalShell, Home: TerminalHome, terminal: true };
