import { type CSSProperties, useState } from "react";

import { rememberAppearance } from "../../appearance/cache";
import { AVAILABLE_TEMPLATES } from "../../appearance/modules";
import {
  type Appearance,
  type Palette,
  PALETTES,
  type PaletteId,
  paletteById,
  paletteLabel,
  previewHref,
  type TemplateInfo,
  TEMPLATES,
  type TemplateId,
  templateById,
} from "../../appearance/registry";
import { Button } from "../../components/ui/Button";
import { useAdminContent } from "../adminContent";
import { adminApi } from "../api";
import styles from "../Admin.module.css";
import { LoadState } from "../components/LoadState";
import { useEntityForm } from "../useEntityForm";
import page from "./AppearancePage.module.css";
import { TemplatePreview } from "./TemplatePreview";

/** The palette as CSS variables, for the swatches and wireframes on this page only. */
const swatchVars = (p: Palette) =>
  ({
    "--s60": p.c60,
    "--s30": p.c30,
    "--s10": p.c10,
    "--son60": p.on60,
    "--son30": p.on30,
    "--son10": p.on10,
  }) as CSSProperties;

/** How the template cards are grouped, after the two design-options pages they came from. */
const TEMPLATE_GROUPS = [
  {
    key: "current",
    title: "Current site",
    note: "the original design",
    match: (t: TemplateInfo) => t.origin === "current site",
  },
  {
    key: "v1",
    title: "First ten options",
    note: "v1 · 1–10",
    match: (t: TemplateInfo) => t.origin.startsWith("v1"),
  },
  {
    key: "v2",
    title: "Refined options",
    note: "v2 · 9A–10C",
    match: (t: TemplateInfo) => t.origin.startsWith("v2"),
  },
];

/** The Appearance tab: pick the public site's template and palette. */
export function AppearancePage() {
  const { status, content } = useAdminContent();
  if (status !== "ready" || !content) return <LoadState />;
  return <AppearanceForm saved={content.appearance} />;
}

function AppearanceForm({ saved }: { saved: Appearance }) {
  const { reload } = useAdminContent();
  const [justSaved, setJustSaved] = useState(false);
  const { alertRef, ...form } = useEntityForm<Appearance, Appearance>({
    initial: saved,
    toInput: (values) => values,
    validate: () => ({}),
    save: async (input) => {
      setJustSaved(false);
      await adminApi.saveAppearance(input);
      await reload();
    },
    onSaved: (input) => {
      rememberAppearance(input);
      setJustSaved(true);
    },
  });
  const { template, palette } = form.values;
  const chosenPalette = paletteById(palette);
  const suggested = templateById(template).suggestedPalette;

  const pickTemplate = (id: TemplateId) => form.update("template", id);

  const pickedTemplate = templateById(template);

  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Appearance</h1>
      </div>
      <ol className={page.steps}>
        <li>
          <b>Pick the colours.</b> Every preview below repaints in them straight
          away.
        </li>
        <li>
          <b>Pick a template.</b> Each preview is the real site, with your real
          content.
        </li>
        <li>
          <b>Save and publish.</b> Visitors see the change on their next visit,
          within a minute.
        </li>
      </ol>
      {justSaved && !form.dirty && (
        <p role="status" className={styles.status}>
          Saved: {pickedTemplate.name} in {paletteLabel(chosenPalette)}.
        </p>
      )}

      <form
        className={`${styles.form} ${page.form}`}
        onSubmit={form.onSubmit}
        noValidate
      >
        {form.submitError && (
          <p role="alert" tabIndex={-1} ref={alertRef} className={styles.alert}>
            {form.submitError}
          </p>
        )}

        <fieldset className={styles.fieldset}>
          <legend>1. Colours</legend>
          <div className={page.paletteRow}>
            <label className={page.selectLabel}>
              <span>Palette (60% main / 30% second / 10% accent)</span>
              <select
                value={palette}
                onChange={(event) =>
                  form.update("palette", event.target.value as PaletteId)
                }
                className={page.select}
              >
                {PALETTES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {paletteLabel(p)}
                    {p.id === suggested
                      ? ` (suggested for ${pickedTemplate.name})`
                      : ""}
                    {p.id === saved.palette ? " (live)" : ""}
                  </option>
                ))}
              </select>
            </label>
            {palette !== suggested && (
              <Button
                variant="ghost"
                onClick={() => form.update("palette", suggested)}
              >
                Use {pickedTemplate.name}&rsquo;s suggested colours
              </Button>
            )}
          </div>
          <div
            className={page.bar}
            style={swatchVars(chosenPalette)}
            aria-hidden="true"
          >
            <span>60 · {chosenPalette.names[0]}</span>
            <span>30 · {chosenPalette.names[1]}</span>
            <span>10 · {chosenPalette.names[2]}</span>
          </div>
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend>2. Template</legend>
          {TEMPLATE_GROUPS.map((group) => (
            <section
              key={group.title}
              className={page.group}
              aria-labelledby={`group-${group.key}`}
            >
              <h2 id={`group-${group.key}`} className={page.groupTitle}>
                {group.title} <span>{group.note}</span>
              </h2>
              <div className={page.templates}>
                {TEMPLATES.filter(group.match).map((t) => {
                  const available = AVAILABLE_TEMPLATES.has(t.id);
                  const code = t.origin.split("·").pop()?.trim() ?? t.origin;
                  return (
                    <div
                      key={t.id}
                      className={page.card}
                      data-disabled={!available || undefined}
                    >
                      <label className={page.cardLabel}>
                        <TemplatePreview
                          template={t.id}
                          palette={palette}
                          name={t.name}
                        />
                        <span className={page.cardHead}>
                          <input
                            type="radio"
                            name="template"
                            value={t.id}
                            checked={template === t.id}
                            disabled={!available}
                            onChange={() => pickTemplate(t.id)}
                            className={page.radio}
                          />
                          <span className={page.cardName}>{t.name}</span>
                          <span
                            className={page.code}
                            title={`Option ${t.origin}`}
                          >
                            {code}
                          </span>
                        </span>
                        <span className={page.chips}>
                          {saved.template === t.id && (
                            <span className={page.chipLive}>Live now</span>
                          )}
                          {template === t.id && saved.template !== t.id && (
                            <span className={page.chipPicked}>Selected</span>
                          )}
                        </span>
                        <span className={page.blurb}>
                          {available ? t.blurb : "Not available in this build."}
                        </span>
                      </label>
                      <a
                        className={page.openLink}
                        href={previewHref({ template: t.id, palette })}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open full preview{" "}
                        <span className="visually-hidden">
                          of {t.name} (opens in a new tab)
                        </span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </fieldset>

        <div className={`${styles.formActions} ${page.actions}`}>
          <p className={page.summary}>
            <span>Selected:</span> <b>{pickedTemplate.name}</b> in{" "}
            <b>{paletteLabel(chosenPalette)}</b>
            {!form.dirty && " (this is live)"}
          </p>
          <Button
            type="submit"
            variant="primary"
            disabled={form.saving || !form.dirty}
            aria-busy={form.saving}
          >
            {form.saving ? "Saving…" : "Save and publish"}
          </Button>
          {form.dirty && (
            <Button variant="ghost" onClick={() => form.setValues(saved)}>
              Undo changes
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
