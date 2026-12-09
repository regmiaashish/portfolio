/** The last 18 latency samples as bars, newest on the right, scaled like the v2 designs
 * (decorative: the number is printed nearby). Style `i` and `i:last-child` in the template. */
export function DeskBars({ samples, className }: { samples: number[]; className?: string }) {
  const recent = samples.slice(-18);
  const sorted = [...recent].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1] || 1;
  const max = Math.max(20, Math.min(Math.max(...recent, 1), median * 3));
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => {
        const value = recent[i - (18 - recent.length)];
        return <i key={i} style={{ height: value ? `${Math.min(100, 6 + (94 * value) / max)}%` : "4%" }} />;
      })}
    </span>
  );
}
