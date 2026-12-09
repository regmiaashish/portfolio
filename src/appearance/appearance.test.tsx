import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { CONTENT_CACHE_KEY } from "../app/ContentProvider";
import { contentSnapshot } from "../data/snapshot";
import { type ContentContextValue, ContentContext } from "../hooks/useContent";
import type { SiteContent } from "../lib/cmsContracts";
import { mustRevalidateContent } from "../lib/contentRevalidate";
import { mockAdminApi } from "../test/admin";
import { jsonResponse } from "../test/fetch";
import { renderApp } from "../test/render";
import { useAppearance } from "./appearance";
import { AppearanceProvider, PAINT_STORAGE_KEY } from "./AppearanceProvider";
import { loadTemplate } from "./modules";
import { PREVIEW_PALETTE_MESSAGE } from "./previewMessage";
import { type Appearance, TEMPLATES } from "./registry";

const root = document.documentElement;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function cacheContent(appearance: Appearance | undefined) {
  const content: Partial<SiteContent> = { ...contentSnapshot, appearance };
  if (!appearance) delete content.appearance;
  localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(content));
}

// The templates are lazy chunks; transform them once up front so each test sees a warm import.
beforeAll(async () => {
  await Promise.all([
    ...TEMPLATES.map((t) => loadTemplate(t.id)),
    import("./templates/blocks/BlocksTemplate"),
    import("./templates/launch/LaunchTemplate"),
    import("./templates/bento/BentoTemplate"),
    import("./templates/workstation/WorkstationTemplate"),
    import("./templates/zine/ZineTemplate"),
    import("./templates/receipt/ReceiptTemplate"),
  ]);
}, 30_000);

afterEach(() => {
  window.history.replaceState({}, "", "/");
  vi.restoreAllMocks();
});

describe("the public site's look", () => {
  it("is the original Console design by default, with no theme toggle", async () => {
    renderApp("/");

    expect(await screen.findByTestId("status-bar")).toBeInTheDocument();
    expect(root.dataset.template).toBe("console");
    expect(root.dataset.palette).toBe("marigold");
    expect(screen.queryByRole("button", { name: /theme/i })).not.toBeInTheDocument();
    expect(localStorage.getItem(PAINT_STORAGE_KEY)).toBeNull();
  });

  it("uses a returning visitor's cached choice straight away and remembers its colours", async () => {
    cacheContent({ template: "blocks", palette: "tomato" });
    renderApp("/");

    const heading = await screen.findByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("AashishRegmi");
    expect(root.dataset.template).toBe("blocks");
    expect(root.dataset.palette).toBe("tomato");
    expect(JSON.parse(localStorage.getItem(PAINT_STORAGE_KEY) ?? "{}")).toEqual({ bg: "#fff4d6", fg: "#111111" });
    // Every project gets a row that links to its case study.
    const work = screen.getByRole("region", { name: /Selected work/ });
    expect(within(work).getAllByRole("link")).toHaveLength(contentSnapshot.projects.length);
  });

  it("treats a cache written before Phase 11 as the default look", async () => {
    cacheContent(undefined);
    renderApp("/");

    expect(await screen.findByTestId("status-bar")).toBeInTheDocument();
    expect(root.dataset.template).toBe("console");
  });

  it("renders the Product Launch template with the tagline as its headline", async () => {
    cacheContent({ template: "launch", palette: "midnight" });
    renderApp("/");

    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(contentSnapshot.profile.tagline);
    expect(screen.getByRole("link", { name: "Let AI pitch me" })).toHaveAttribute("href", "/pitch");
  });

  it.each(
    TEMPLATES.filter((t) => t.id !== "console").map((t) => [t.id, t.suggestedPalette] as const),
  )("renders the %s template's home: one h1, the main nav, every project, Pitch Me and contact", async (template, palette) => {
    cacheContent({ template, palette });
    renderApp("/");

    expect(await screen.findAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(root.dataset.template).toBe(template);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    for (const project of contentSnapshot.projects) {
      const link = screen
        .queryAllByRole("link", { name: new RegExp(escapeRegExp(project.name)) })
        .find((a) => a.getAttribute("href") === `/work/${project.slug}`);
      // Desktop-style templates list projects in an explorer and link the selected one.
      const button = screen.queryAllByRole("button", { name: new RegExp(escapeRegExp(project.name)) })[0];
      expect(link ?? button, project.name).toBeTruthy();
    }
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/pitch");
    expect(hrefs).toContain("/contact");
  });

  it("lets a visitor browse projects in the Workstation explorer", async () => {
    cacheContent({ template: "workstation", palette: "putty" });
    renderApp("/");
    const user = userEvent.setup();

    const files = await screen.findByRole("list", { name: "Projects" });
    const [, second] = within(files).getAllByRole("button");
    await user.click(second);
    expect(second).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { level: 3, name: contentSnapshot.projects[1].name })).toBeInTheDocument();
  });

  it("speaks plainly on inner pages outside Console, and like a terminal in Console", async () => {
    cacheContent({ template: "zine", palette: "newsprint" });
    const { unmount } = renderApp("/work");

    expect(await screen.findByRole("heading", { level: 1, name: /work/i })).toBeInTheDocument();
    expect(screen.getByText(/Filter by technology/)).toBeInTheDocument();
    expect(screen.queryByText(/filter --stack/)).not.toBeInTheDocument();
    expect(screen.queryByText(/~\/work/)).not.toBeInTheDocument();
    unmount();

    cacheContent({ template: "console", palette: "marigold" });
    renderApp("/work");
    expect(await screen.findByText(/filter --stack/)).toBeInTheDocument();
  });

  it("runs the Workstation desktop: tabs, closing and reopening windows", async () => {
    cacheContent({ template: "workstation", palette: "putty" });
    renderApp("/");
    const user = userEvent.setup();

    const about = await screen.findByRole("tab", { name: "About" });
    expect(about).toHaveAttribute("aria-selected", "true");
    about.focus();
    await user.keyboard("{ArrowRight}");
    const experience = screen.getByRole("tab", { name: "Experience" });
    expect(experience).toHaveAttribute("aria-selected", "true");
    expect(experience).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "Experience" })).toHaveTextContent(contentSnapshot.career[0].role);

    const monitor = screen.getByRole("region", { name: "System Monitor" });
    await user.click(screen.getByRole("button", { name: "Close System Monitor" }));
    expect(monitor).toHaveAttribute("data-closed", "true");
    await user.click(screen.getByRole("button", { name: "Monitor" }));
    expect(monitor).not.toHaveAttribute("data-closed");
    expect(within(screen.getByRole("navigation", { name: "Desktop" })).getByRole("link", { name: "Mail" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("keeps the shared inner pages, inside the template's own header and footer", async () => {
    cacheContent({ template: "blocks", palette: "putty" });
    renderApp("/work");

    expect(await screen.findByRole("heading", { level: 1, name: /work/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.queryByTestId("status-bar")).not.toBeInTheDocument();
  });

  it("shows the admin's ?preview= look without remembering it", async () => {
    cacheContent({ template: "blocks", palette: "tomato" });
    localStorage.removeItem(PAINT_STORAGE_KEY);
    window.history.replaceState({}, "", "/?preview=launch.cobalt");
    renderApp("/");

    expect(await screen.findByRole("link", { name: "Let AI pitch me" })).toBeInTheDocument();
    expect(root.dataset.template).toBe("launch");
    expect(root.dataset.palette).toBe("cobalt");
    expect(localStorage.getItem(PAINT_STORAGE_KEY)).toBeNull();
  });

  it("ignores a preview link for a look that does not exist", async () => {
    window.history.replaceState({}, "", "/?preview=evil.cobalt");
    renderApp("/");

    expect(await screen.findByTestId("status-bar")).toBeInTheDocument();
    expect(root.dataset.template).toBe("console");
  });

  it("is removed again when the visitor leaves the public site", async () => {
    cacheContent({ template: "blocks", palette: "tomato" });
    const view = renderApp("/");
    await screen.findByRole("heading", { level: 1 });

    view.unmount();

    expect(root.dataset.template).toBeUndefined();
    expect(root.dataset.palette).toBeUndefined();
    expect(root.style.getPropertyValue("--color-bg")).toBe("");
  });
});

describe("a first visit", () => {
  function Probe() {
    const { appearance } = useAppearance();
    return <p>{`${appearance.template}/${appearance.palette}`}</p>;
  }

  function renderWith(value: ContentContextValue) {
    return (
      <ContentContext.Provider value={value}>
        <AppearanceProvider waitMs={1000}>
          <Probe />
        </AppearanceProvider>
      </ContentContext.Provider>
    );
  }

  it("waits for the API's choice, then keeps it for the rest of the visit", async () => {
    const waiting: ContentContextValue = { content: contentSnapshot, source: "snapshot", settled: false };
    const view = render(renderWith(waiting));
    expect(screen.getByLabelText("Loading")).toHaveAttribute("aria-busy", "true");

    const fromApi = { ...contentSnapshot, appearance: { template: "blocks", palette: "putty" } } as const;
    view.rerender(renderWith({ content: fromApi, source: "api", settled: true }));
    expect(await screen.findByText("blocks/putty")).toBeInTheDocument();

    // A later change (e.g. another response) does not rebuild the page under the visitor.
    const changed = { ...contentSnapshot, appearance: { template: "launch", palette: "cobalt" } } as const;
    view.rerender(renderWith({ content: changed, source: "api", settled: true }));
    expect(screen.getByText("blocks/putty")).toBeInTheDocument();
  });

  it("falls back to the default look when the API is slow", async () => {
    const waiting: ContentContextValue = { content: contentSnapshot, source: "snapshot", settled: false };
    render(renderWith(waiting));

    await act(() => new Promise((resolve) => setTimeout(resolve, 1050)));

    expect(screen.getByText("console/marigold")).toBeInTheDocument();
  });
});

describe("admin Appearance tab", () => {
  it("saves the chosen template and palette, and updates this browser's cached look", async () => {
    const user = userEvent.setup();
    cacheContent({ template: "console", palette: "marigold" });
    const { calls } = mockAdminApi({
      "PUT /api/v1/admin/appearance": (init) => jsonResponse(200, JSON.parse(String(init?.body))),
    });
    renderApp("/admin/appearance");

    const save = await screen.findByRole("button", { name: "Save and publish" });
    expect(save).toBeDisabled();
    expect(screen.getByRole("radio", { name: /^Console/ })).toBeChecked();
    // Every template in the registry is built, so none is held back.
    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeEnabled();

    await user.click(screen.getByRole("radio", { name: /^Blocks/ }));
    await user.selectOptions(screen.getByLabelText(/Palette/), "Cream / Jet Black / Tomato (suggested for Blocks)");
    expect(screen.getByRole("link", { name: /Open full preview of Blocks/ })).toHaveAttribute(
      "href",
      "/?preview=blocks.tomato",
    );
    expect(screen.getByText(/^Selected:/).parentElement).toHaveTextContent(
      "Selected: Blocks in Cream / Jet Black / Tomato",
    );
    await user.click(save);

    expect(await screen.findByRole("status")).toHaveTextContent("Saved: Blocks in Cream / Jet Black / Tomato.");
    expect(calls("PUT", "/api/v1/admin/appearance")[0].body).toEqual({ template: "blocks", palette: "tomato" });
    expect(JSON.parse(localStorage.getItem(CONTENT_CACHE_KEY) ?? "{}").appearance).toEqual({
      template: "blocks",
      palette: "tomato",
    });
    // …and for the next two minutes this browser revalidates GET /content, so the 60 s HTTP
    // cache can't bring the old look back.
    expect(mustRevalidateContent()).toBe(true);
  });

  it("offers the template's suggested palette", async () => {
    const user = userEvent.setup();
    mockAdminApi();
    renderApp("/admin/appearance");

    await user.click(await screen.findByRole("radio", { name: /^Product Launch/ }));
    await user.click(screen.getByRole("button", { name: /Use Product Launch.s suggested colours/ }));

    expect(screen.getByLabelText(/Palette/)).toHaveValue("midnight");
  });

  it("shows every template as a live preview that follows the palette picker", async () => {
    const user = userEvent.setup();
    mockAdminApi();
    renderApp("/admin/appearance");

    await screen.findByRole("radio", { name: /^Zine/ });
    const frames = Array.from(document.querySelectorAll<HTMLIFrameElement>("iframe"));
    expect(frames).toHaveLength(TEMPLATES.length);
    // Each frame is the real site in preview mode, hidden from assistive tech and the tab order.
    expect(frames.map((f) => f.getAttribute("src"))).toContain("/?preview=zine.marigold");
    for (const frame of frames) {
      expect(frame).toHaveAttribute("aria-hidden", "true");
      expect(frame).toHaveAttribute("tabindex", "-1");
    }

    // Changing the palette messages every frame instead of reloading it.
    const posts = frames.map((frame) => vi.spyOn(frame.contentWindow!, "postMessage"));
    await user.selectOptions(screen.getByLabelText(/Palette/), "cobalt");
    for (const post of posts) {
      expect(post).toHaveBeenCalledWith({ type: PREVIEW_PALETTE_MESSAGE, palette: "cobalt" }, window.location.origin);
    }
    expect(frames.map((f) => f.getAttribute("src"))).toContain("/?preview=zine.marigold");
  });
});

describe("a framed preview", () => {
  it("switches palette when the admin page asks, and ignores anyone else", async () => {
    window.history.replaceState({}, "", "/?preview=zine.newsprint");
    const parent = { postMessage: () => {} } as unknown as Window;
    vi.spyOn(window, "parent", "get").mockReturnValue(parent);
    renderApp("/");
    await screen.findByRole("heading", { level: 1 });
    expect(root.dataset.palette).toBe("newsprint");

    const send = (data: unknown, source: unknown, origin = window.location.origin) =>
      act(() => {
        window.dispatchEvent(new MessageEvent("message", { data, origin, source: source as Window }));
      });
    send({ type: PREVIEW_PALETTE_MESSAGE, palette: "cobalt" }, window); // not the parent
    send({ type: PREVIEW_PALETTE_MESSAGE, palette: "cobalt" }, parent, "https://evil.example");
    send({ type: PREVIEW_PALETTE_MESSAGE, palette: "nope" }, parent);
    expect(root.dataset.palette).toBe("newsprint");

    send({ type: PREVIEW_PALETTE_MESSAGE, palette: "cobalt" }, parent);
    expect(root.dataset.palette).toBe("cobalt");
    expect(root.dataset.template).toBe("zine");
  });
});
