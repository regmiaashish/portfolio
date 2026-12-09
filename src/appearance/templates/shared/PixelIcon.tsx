/* Hand-drawn pixel icons (from the v2 design), one character per pixel:
   '#' or 'x' ink (currentColor), '.' fill (--icfill), 'a' accent (the 10% colour),
   ' ' transparent. */
const ICONS = {
  person: [
    "     ######     ",
    "    #......#    ",
    "    #......#    ",
    "    #......#    ",
    "     ######     ",
    "   ##########   ",
    "  #..........#  ",
    " #............# ",
    " #............# ",
    " ############## ",
  ],
  folder: [
    " ######         ",
    "#......#        ",
    "#.......#######",
    "#..............#",
    "################",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "################",
  ],
  chart: [
    "################",
    "#..............#",
    "#...........a..#",
    "#...........a..#",
    "#.......#...a..#",
    "#.......#...a..#",
    "#...#...#...a..#",
    "#.#.#.#.#.#.a..#",
    "#.#.#.#.#.#.a..#",
    "#..............#",
    "################",
  ],
  bot: [
    "       ##       ",
    "       aa       ",
    "  ############  ",
    " #............# ",
    " #..aa....aa..# ",
    " #..aa....aa..# ",
    " #............# ",
    " #....####....# ",
    " #............# ",
    "  ############  ",
    "   ##      ##   ",
  ],
  mail: [
    "################",
    "##............##",
    "#.##........##.#",
    "#...##....##...#",
    "#.....####.....#",
    "#..............#",
    "#..............#",
    "################",
  ],
  doc: [
    "##########    ",
    "#........##   ",
    "#........#.#  ",
    "#........#..# ",
    "#........#####",
    "#............#",
    "#..#######...#",
    "#............#",
    "#..#########.#",
    "#............#",
    "#..########..#",
    "#............#",
    "#..######....#",
    "#............#",
    "##############",
  ],
  term: [
    "################",
    "#xxxxxxxxxxxxxx#",
    "#x.xxxxxxxxxxxx#",
    "#xx.xxxxxxxxxxx#",
    "#x.xxxaaaxxxxxx#",
    "#xxxxxxxxxxxxxx#",
    "#xxxxxxxxxxxxxx#",
    "################",
    "     ######     ",
    "   ##########   ",
  ],
  trash: [
    "     ######     ",
    " ############## ",
    "  #..........#  ",
    "  #.#..#..#..#  ",
    "  #.#..#..#..#  ",
    "  #.#..#..#..#  ",
    "  #.#..#..#..#  ",
    "  #..........#  ",
    "  ############  ",
  ],
  disk: [
    "################",
    "#..............#",
    "#..............#",
    "#..............#",
    "#..............#",
    "################",
    "#..........aa..#",
    "################",
  ],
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
  logo: ["  ####  ", " ##  ## ", "##    ##", "########", "##    ##", "##    ##", "##    ##"],
} as const;

export type PixelIconName = keyof typeof ICONS;

const FILL = { "#": "currentColor", x: "currentColor", ".": "var(--icfill, #fff)", a: "var(--color-accent)" } as const;

export function PixelIcon({ name, scale = 2, className }: { name: PixelIconName; scale?: number; className?: string }) {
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
      // '#' and 'x' are both ink: merge them into one run.
      while (end < row.length && FILL[row[end] as keyof typeof FILL] === FILL[ch]) end++;
      rects.push({ x, y, w: end - x, fill: FILL[ch] });
      x = end;
    }
  });
  return (
    <svg
      className={className}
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
