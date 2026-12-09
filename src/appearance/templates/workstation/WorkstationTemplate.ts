import type { TemplateModule } from "../../templateModule";
import { WorkstationHome, WorkstationShell } from "./Workstation";

/** Workstation (v2 · 9B): windows on a desk, a taskbar for navigation. */
export const workstationTemplate: TemplateModule = { Shell: WorkstationShell, Home: WorkstationHome };
