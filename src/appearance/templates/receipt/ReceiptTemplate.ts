import type { TemplateModule } from "../../templateModule";
import { ReceiptHome, ReceiptShell } from "./Receipt";

/** Receipt (v2 · 10B): a printed receipt of the stack, projects as torn-off tickets. */
export const receiptTemplate: TemplateModule = {
  Shell: ReceiptShell,
  Home: ReceiptHome,
};
