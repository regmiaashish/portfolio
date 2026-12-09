import { pad2 } from "./names";
import styles from "./Hours.module.css";

const KATHMANDU = 345; // UTC+5:45, in minutes
const SLOTS = 48; // half hours in a UTC day

/** Is this half-hour slot (UTC) inside 09:00–18:00 at that offset? */
function working(offset: number, slot: number): boolean {
  const local = (((slot * 30 + offset) % 1440) + 1440) % 1440;
  return local >= 540 && local < 1080;
}

/** "03:15–12:15": a 09:00–18:00 day at that offset, in UTC. */
function span(offset: number): string {
  const at = (m: number) => {
    const v = (((m - offset) % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(v / 60))}:${pad2(v % 60)}`;
  };
  return `${at(540)}–${at(1080)}`;
}

/**
 * Two working days on one UTC axis: Kathmandu's and the visitor's (when the API knows their
 * offset), with the shared half hours in the accent. Read out as text; the cells are decorative.
 */
export function Hours({ city, offset, className }: { city: string | null; offset: number | null; className?: string }) {
  const rows: [string, number][] = [["Kathmandu", KATHMANDU]];
  if (offset !== null) rows.push([city ?? "You", offset]);
  const label =
    `Working hours, 09:00 to 18:00 local, in UTC: ` + rows.map(([name, off]) => `${name} ${span(off)}`).join(", ");
  return (
    <div className={`${styles.hrs} ${className ?? ""}`} role="img" aria-label={label}>
      {rows.map(([name, off]) => (
        <div key={name} className={styles.row} aria-hidden="true">
          <span className={styles.name}>{name}</span>
          {Array.from({ length: SLOTS }, (_, s) => {
            const mine = working(KATHMANDU, s);
            const theirs = offset !== null && working(offset, s);
            const on = working(off, s);
            return <i key={s} className={on && mine && theirs ? styles.both : on ? styles.on : undefined} />;
          })}
        </div>
      ))}
      <div className={styles.axis} aria-hidden="true">
        <span />
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
      </div>
    </div>
  );
}
