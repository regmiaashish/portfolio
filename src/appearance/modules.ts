import { consoleTemplate } from "./templates/console/ConsoleTemplate";
import type { TemplateId } from "./registry";
import type { TemplateModule } from "./templateModule";

/**
 * Console ships in the main bundle (it is the default, so it never waits); every other
 * template is its own chunk with its own fonts, fetched only when it is the one in use.
 */
const LOADERS: Partial<Record<TemplateId, () => Promise<TemplateModule>>> = {
  blocks: () => import("./templates/blocks/BlocksTemplate").then((m) => m.blocksTemplate),
  launch: () => import("./templates/launch/LaunchTemplate").then((m) => m.launchTemplate),
  bento: () => import("./templates/bento/BentoTemplate").then((m) => m.bentoTemplate),
  workstation: () => import("./templates/workstation/WorkstationTemplate").then((m) => m.workstationTemplate),
  zine: () => import("./templates/zine/ZineTemplate").then((m) => m.zineTemplate),
  receipt: () => import("./templates/receipt/ReceiptTemplate").then((m) => m.receiptTemplate),
  calm: () => import("./templates/calm/CalmTemplate").then((m) => m.calmTemplate),
  festival: () => import("./templates/festival/FestivalTemplate").then((m) => m.festivalTemplate),
  swiss: () => import("./templates/swiss/SwissTemplate").then((m) => m.swissTemplate),
  terminal: () => import("./templates/terminal/TerminalTemplate").then((m) => m.terminalTemplate),
  blueprint: () => import("./templates/blueprint/BlueprintTemplate").then((m) => m.blueprintTemplate),
  editorial: () => import("./templates/editorial/EditorialTemplate").then((m) => m.editorialTemplate),
  desktop: () => import("./templates/desktop/DesktopTemplate").then((m) => m.desktopTemplate),
  brutal: () => import("./templates/brutal/BrutalTemplate").then((m) => m.brutalTemplate),
  system: () => import("./templates/system/SystemTemplate").then((m) => m.systemTemplate),
  pastel: () => import("./templates/pastel/PastelTemplate").then((m) => m.pastelTemplate),
};

/** Templates that exist in this build (the admin only offers these). */
export const AVAILABLE_TEMPLATES = new Set<TemplateId>(["console", ...(Object.keys(LOADERS) as TemplateId[])]);

const pending = new Map<TemplateId, Promise<TemplateModule>>();
const loaded = new Map<TemplateId, TemplateModule>();

/** The template's module if it is already here (always for Console), else undefined. */
export function loadedTemplate(id: TemplateId): TemplateModule | undefined {
  return LOADERS[id] ? loaded.get(id) : consoleTemplate;
}

/** Fetches a template's chunk once. A failed chunk (a deploy in between, a flaky network)
 * resolves to Console, so the site is never blank. */
export function loadTemplate(id: TemplateId): Promise<TemplateModule> {
  const ready = loadedTemplate(id);
  if (ready) return Promise.resolve(ready);
  let promise = pending.get(id);
  if (!promise) {
    const load = LOADERS[id] as () => Promise<TemplateModule>;
    promise = load()
      .catch(() => consoleTemplate)
      .then((module) => {
        loaded.set(id, module);
        return module;
      });
    pending.set(id, promise);
  }
  return promise;
}
