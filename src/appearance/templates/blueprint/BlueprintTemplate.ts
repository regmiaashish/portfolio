import type { TemplateModule } from "../../templateModule";
import { BlueprintHome, BlueprintShell } from "./Blueprint";

/** Blueprint (v1 · 7): an engineering drawing; projects are spec sheets, skills a parts list. */
export const blueprintTemplate: TemplateModule = { Shell: BlueprintShell, Home: BlueprintHome };
