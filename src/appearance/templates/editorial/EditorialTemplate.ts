import type { TemplateModule } from "../../templateModule";
import { EditorialHome, EditorialShell } from "./Editorial";

/** Editorial (v1 · 8): a warm magazine with a masthead, drop cap and a dark letters band. */
export const editorialTemplate: TemplateModule = { Shell: EditorialShell, Home: EditorialHome };
