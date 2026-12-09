import { describe, expect, it } from "vitest";

import { contrast } from "./color";
import { paletteTokens } from "./paletteTokens";
import { PALETTES } from "./registry";

const TEXT: [string, string][] = [
  ["--color-text", "--color-bg"],
  ["--color-text", "--color-surface"],
  ["--color-text", "--color-surface-sunken"],
  ["--color-text-muted", "--color-bg"],
  ["--color-text-muted", "--color-surface"],
  ["--color-text-muted", "--color-surface-sunken"],
  ["--color-link", "--color-bg"],
  ["--color-link", "--color-surface"],
  ["--color-ok-text", "--color-bg"],
  ["--color-ok-text", "--color-surface"],
  ["--color-err-text", "--color-bg"],
  ["--color-err-text", "--color-surface"],
  ["--color-accent-contrast", "--color-accent"],
  ["--color-accent-contrast", "--color-accent-hover"],
  ["--color-telemetry", "--color-panel"],
  ["--color-telemetry", "--color-panel-header"],
  ["--on30", "--c30"],
  ["--on30-muted", "--c30"],
];
const UI: [string, string][] = [
  ["--c30-text", "--color-bg"],
  ["--c10-on30", "--c30"],
  ["--c30-text", "--color-surface"],
  ["--color-border-strong", "--color-bg"],
  ["--color-border-strong", "--color-surface"],
  ["--color-focus", "--color-bg"],
  ["--color-focus", "--color-surface"],
  ["--color-ok", "--color-surface"],
  ["--color-err", "--color-surface"],
  ["--color-live", "--color-bg"],
  ["--color-signal", "--color-surface-sunken"],
  ["--color-ok", "--color-surface-sunken"],
  ["--color-err", "--color-surface-sunken"],
];

describe.each(PALETTES.filter((p) => p.id !== "marigold"))("palette $id", (palette) => {
  const tokens = paletteTokens(palette);

  it.each(TEXT)("%s on %s reaches 4.5:1", (fg, bg) => {
    expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(UI)("%s on %s reaches 3:1", (fg, bg) => {
    expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(3);
  });
});

it("leaves the original design's hand-tuned tokens alone", () => {
  expect(paletteTokens(PALETTES[0])).toEqual({});
});
