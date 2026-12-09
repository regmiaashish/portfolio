/** Small sRGB helpers for deriving palette tokens and checking WCAG contrast. */

type Rgb = [number, number, number];

function parse(hex: string): Rgb {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb;
}

function toHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

/** `amount` of `b` mixed into `a` (0 = a, 1 = b). */
export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [parse(a), parse(b)];
  return toHex(x.map((c, i) => c + (y[i] - c) * amount) as Rgb);
}

export function luminance(hex: string): number {
  const [r, g, b] = parse(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** True when light text reads better than dark text on this colour. */
export function isDark(hex: string): boolean {
  return contrast(hex, "#ffffff") > contrast(hex, "#000000");
}

/**
 * `preferred` if it reaches `min` contrast on `background`; otherwise the closest colour on
 * the way from `preferred` to black or white (whichever contrasts more) that does. Black or
 * white always reaches 4.5:1, so the result always passes.
 */
export function readable(preferred: string, background: string, min: number): string {
  if (contrast(preferred, background) >= min) return preferred;
  const target = isDark(background) ? "#ffffff" : "#000000";
  for (let step = 1; step <= 20; step += 1) {
    const candidate = mix(preferred, target, step / 20);
    if (contrast(candidate, background) >= min) return candidate;
  }
  return target;
}

/** Like `readable`, but the result must reach `min` on every one of `backgrounds`. */
export function readableOnAll(preferred: string, backgrounds: string[], min: number): string {
  let colour = preferred;
  for (let pass = 0; pass < 4; pass += 1) {
    for (const background of backgrounds) colour = readable(colour, background, min);
    if (backgrounds.every((background) => contrast(colour, background) >= min)) return colour;
  }
  return colour;
}
