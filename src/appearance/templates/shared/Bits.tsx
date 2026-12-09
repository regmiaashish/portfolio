import type { CareerEntry, SkillGroup } from "../../../lib/cmsContracts";

/** The last 16 latency samples as bars (decorative; the number is shown as text nearby). */
export function LiveBars({ samples, className }: { samples: number[]; className?: string }) {
  const max = Math.max(20, ...samples);
  const bars = Array.from({ length: 16 }, (_, i) => samples[samples.length - 16 + i]);
  return (
    <span className={className} aria-hidden="true">
      {bars.map((value, i) => (
        <i key={i} style={{ height: value ? `${Math.max(8, (100 * value) / max)}%` : "5%" }} />
      ))}
    </span>
  );
}

export function Tags({ items, label, className, max }: { items: string[]; label: string; className?: string; max?: number }) {
  const shown = max ? items.slice(0, max) : items;
  return (
    <ul className={className} aria-label={label}>
      {shown.map((item) => (
        <li key={item}>{item}</li>
      ))}
      {max && items.length > max && <li>+{items.length - max}</li>}
    </ul>
  );
}

export function CareerList({ career, className }: { career: CareerEntry[]; className?: string }) {
  return (
    <ol className={className}>
      {career.map((entry) => (
        <li key={`${entry.role}-${entry.company}-${entry.period}`}>
          <span data-part="when">{entry.period}</span>
          <div>
            <b>{entry.role}</b>
            <span data-part="company">{entry.company}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function SkillGroups({
  skills,
  className,
  tagClassName,
  level = 3,
}: {
  skills: SkillGroup[];
  className?: string;
  tagClassName?: string;
  level?: 3 | 4;
}) {
  const Heading = level === 3 ? "h3" : "h4";
  return (
    <div className={className}>
      {skills.map((group) => (
        <div key={group.title} data-part="group">
          <Heading>{group.title}</Heading>
          <p>{group.description}</p>
          <Tags items={group.skills} label={`${group.title} skills`} className={tagClassName} />
        </div>
      ))}
    </div>
  );
}
