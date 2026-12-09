import { describe, expect, it } from "vitest";

import { DEFAULT_APPEARANCE, previewFromSearch, toAppearance } from "./registry";
import { resolveAppearance } from "./resolveAppearance";

const zine = { template: "zine", palette: "putty" } as const;
const base = { preview: null, source: "snapshot", contentAppearance: undefined, settled: false, timedOut: false } as const;

describe("resolveAppearance", () => {
  it("waits on a first visit until the API answers or the wait is over", () => {
    expect(resolveAppearance(base)).toBeNull();
    expect(resolveAppearance({ ...base, source: "api", contentAppearance: zine, settled: true })).toEqual(zine);
    expect(resolveAppearance({ ...base, timedOut: true })).toEqual(DEFAULT_APPEARANCE);
    expect(resolveAppearance({ ...base, settled: true })).toEqual(DEFAULT_APPEARANCE);
  });

  it("uses a returning visitor's cached look straight away", () => {
    expect(resolveAppearance({ ...base, source: "cache", contentAppearance: zine })).toEqual(zine);
  });

  it("treats a cache from before Phase 11, or an unknown look, as the default", () => {
    expect(resolveAppearance({ ...base, source: "cache" })).toEqual(DEFAULT_APPEARANCE);
    expect(
      resolveAppearance({ ...base, source: "api", contentAppearance: { template: "gone", palette: "putty" } }),
    ).toEqual(DEFAULT_APPEARANCE);
  });

  it("lets the admin's preview link win", () => {
    expect(resolveAppearance({ ...base, preview: zine })).toEqual(zine);
  });
});

describe("preview links", () => {
  it("accepts only known template.palette pairs", () => {
    expect(previewFromSearch("?preview=zine.putty")).toEqual(zine);
    expect(previewFromSearch("?preview=zine")).toBeNull();
    expect(previewFromSearch("?preview=evil.putty")).toBeNull();
    expect(previewFromSearch("")).toBeNull();
    expect(toAppearance("zine")).toBeNull();
  });
});
