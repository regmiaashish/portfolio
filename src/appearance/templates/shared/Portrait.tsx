/**
 * A dithered placeholder portrait (no photo is published): the v2 design's grey silhouette,
 * Atkinson-dithered to two colours like a 1-bit scan. It is computed once per size in plain
 * JS and drawn as SVG, so the colours come from CSS (`--portrait-dark` on `--portrait-light`,
 * default: the text colour on the page colour) and follow the palette. Decorative.
 */

const cache = new Map<string, string>();

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The silhouette's grey level (0-255) at a pixel, as drawn by the design's canvas code. */
function shade(x: number, y: number, w: number, h: number): number {
  // Body: an ellipse below the frame, darkening towards the bottom.
  const bx = (x - w * 0.5) / (w * 0.47);
  const by = (y - h * 1.04) / (h * 0.38);
  if (bx * bx + by * by <= 1) return 90 + (30 - 90) * clamp01((y - h * 0.6) / (h * 0.4));
  // Head: an ellipse lit from the top left.
  const hx = (x - w * 0.5) / (w * 0.2);
  const hy = (y - h * 0.4) / (h * 0.19);
  if (hx * hx + hy * hy <= 1) {
    const t = clamp01(Math.hypot(x - w * 0.43, y - h * 0.34) / (w * 0.3));
    return 168 + (58 - 168) * t;
  }
  // Background: light at the top, darker at the bottom.
  return 236 + (162 - 236) * (y / h);
}

/** Atkinson dither, then the dark pixels as one SVG path (runs merged per row). */
function ditherPath(w: number, h: number): string {
  const key = `${w}x${h}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y * w + x] = shade(x + 0.5, y + 0.5, w, h);
  const add = (x: number, y: number, e: number) => {
    if (x >= 0 && x < w && y < h) g[y * w + x] += e;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const old = g[i];
      const next = old < 128 ? 0 : 255;
      const e = (old - next) / 8;
      g[i] = next;
      add(x + 1, y, e);
      add(x + 2, y, e);
      add(x - 1, y + 1, e);
      add(x, y + 1, e);
      add(x + 1, y + 1, e);
      add(x, y + 2, e);
    }
  }
  let d = "";
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      if (g[y * w + x] !== 0) {
        x++;
        continue;
      }
      let end = x;
      while (end < w && g[y * w + end] === 0) end++;
      d += `M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  }
  cache.set(key, d);
  return d;
}

export function Portrait({ className, width = 120, height = 146 }: { className?: string; width?: number; height?: number }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <rect width={width} height={height} fill="var(--portrait-light, var(--color-bg))" />
      <path d={ditherPath(width, height)} fill="var(--portrait-dark, var(--color-text))" />
    </svg>
  );
}
