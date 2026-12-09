/* The three Pitch Me agents as pixel icons, one character per pixel:
   '#' ink (currentColor), '.' fill (--icfill), 'a' accent, ' ' transparent. Decorative. */
const ICONS = {
  research: [
    "  #####     ",
    " #.....#    ",
    "#.......#   ",
    "#.......#   ",
    "#.......#   ",
    " #.....#    ",
    "  #####a    ",
    "       aa   ",
    "        aa  ",
    "         aa ",
  ],
  match: [
    "####     ####",
    "#..#     #..#",
    "#..#aaaaa#..#",
    "#..#     #..#",
    "####     ####",
  ],
  write: [
    "         ## ",
    "        #..#",
    "       #..# ",
    "      #..#  ",
    "     #..#   ",
    "    #..#    ",
    "   #..#     ",
    "  #..#      ",
    " #a#        ",
    "#a#         ",
    "##          ",
  ],
} as const;

export type StepName = keyof typeof ICONS;

const FILL = {
  "#": "currentColor",
  ".": "var(--icfill, transparent)",
  a: "var(--color-accent)",
} as const;

export function StepIcon({
  name,
  scale = 2,
}: {
  name: StepName;
  scale?: number;
}) {
  const rows = ICONS[name];
  const width = Math.max(...rows.map((r) => r.length));
  const rects: { x: number; y: number; w: number; fill: string }[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x] as keyof typeof FILL | " ";
      if (ch === " ") {
        x++;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === ch) end++;
      rects.push({ x, y, w: end - x, fill: FILL[ch] });
      x = end;
    }
  });
  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * scale}
      height={rows.length * scale}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {rects.map((r) => (
        <rect
          key={`${r.x}-${r.y}`}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
}
