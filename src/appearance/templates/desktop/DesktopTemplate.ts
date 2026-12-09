import type { TemplateModule } from "../../templateModule";
import { DesktopHome, DesktopShell } from "./Desktop";

/** Desktop OS (v1 · 9): draggable windows, desktop icons and a taskbar of open windows. */
export const desktopTemplate: TemplateModule = { Shell: DesktopShell, Home: DesktopHome };
