/* The three Pitch Me agent icons from the 10C design, one character per pixel:
   '#' ink (currentColor), '.' fill (--bl-icfill), 'a' accent. */
const ICONS = {
  mag: [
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
  link: ["####     ####", "#..#     #..#", "#..#aaaaa#..#", "#..#     #..#", "####     ####"],
  pen: [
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

const FILL = { "#": "currentColor", ".": "var(--bl-icfill)", a: "var(--bl-icaccent)" } as const;

export function BlocksIcon({ name, scale = 2 }: { name: keyof typeof ICONS; scale?: number }) {
  const rows = ICONS[name];
  const width = Math.max(...rows.map((row) => row.length));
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
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}
