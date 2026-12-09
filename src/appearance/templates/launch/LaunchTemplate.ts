import type { TemplateModule } from "../../templateModule";
import { LaunchHome, LaunchShell } from "./Launch";

export const launchTemplate: TemplateModule = { Shell: LaunchShell, Home: LaunchHome };
