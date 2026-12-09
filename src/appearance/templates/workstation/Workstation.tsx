import "./workstation.css";

import { type KeyboardEvent, type ReactNode, useId, useState } from "react";

import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, SkillGroups, Tags } from "../shared/Bits";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { DeskWindow } from "../shared/DeskWindow";
import { Hours } from "../shared/Hours";
import { splitName } from "../shared/names";
import { useDeskStats } from "../shared/useDeskStats";
import { useWindows, type WinState } from "../shared/useWindows";
import { PixelIcon, type PixelIconName } from "../shared/PixelIcon";
import { Portrait } from "../shared/Portrait";
import styles from "./Workstation.module.css";

/* --- the window manager ---------------------------------------------------------------- */

type WinId = "welcome" | "work" | "monitor";

const INITIAL: Record<WinId, WinState> = {
  welcome: { open: true, z: 3, pos: null },
  work: { open: true, z: 2, pos: null },
  monitor: { open: true, z: 1, pos: null },
};

const WIN_CLASSES = {
  win: styles.win,
  focus: styles.focus,
  titleBar: styles.titleBar,
  title: styles.title,
  close: styles.close,
  body: styles.body,
};

/* --- pieces ------------------------------------------------------------------------------ */

const TABS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "you", label: "You & me" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function Tabs({ active, onChange, panels }: { active: TabId; onChange: (id: TabId) => void; panels: Record<TabId, ReactNode> }) {
  const base = useId();
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = TABS.findIndex((t) => t.id === active);
    const next =
      event.key === "ArrowRight" ? (index + 1) % TABS.length
      : event.key === "ArrowLeft" ? (index - 1 + TABS.length) % TABS.length
      : event.key === "Home" ? 0
      : event.key === "End" ? TABS.length - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    onChange(TABS[next].id);
    document.getElementById(`${base}-tab-${TABS[next].id}`)?.focus();
  };
  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="About me">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${base}-tab-${tab.id}`}
            aria-selected={tab.id === active}
            aria-controls={`${base}-panel-${tab.id}`}
            tabIndex={tab.id === active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={onKeyDown}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {TABS.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={tab.id !== active}
          className={styles.panel}
          tabIndex={0}
        >
          {panels[tab.id]}
        </div>
      ))}
    </>
  );
}

/** The last 18 latency samples as a line chart, newest on the right (decorative: the
 * numbers are printed below it). */
function LineChart({ samples }: { samples: number[] }) {
  const recent = samples.slice(-18);
  const sorted = [...recent].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1] || 1;
  const max = Math.max(20, Math.min(Math.max(...recent, 1), median * 3));
  const n = recent.length;
  const points = recent
    .map((v, i) => `${((300 * (i + 18 - n)) / 17).toFixed(1)},${(92 - (84 * Math.min(v, max)) / max).toFixed(1)}`)
    .join(" ");
  return (
    <svg className={styles.chart} viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
      {[25, 50, 75].map((y) => (
        <line key={`h${y}`} x1="0" x2="300" y1={y} y2={y} className={styles.grid} />
      ))}
      {[60, 120, 180, 240].map((x) => (
        <line key={`v${x}`} x1={x} x2={x} y1="0" y2="100" className={styles.grid} />
      ))}
      {n > 1 && <polyline points={points} className={styles.plot} />}
      {n === 1 && <circle cx="296" cy={92 - (84 * Math.min(recent[0], max)) / max} r="3" className={styles.dot} />}
    </svg>
  );
}

/* --- the template -------------------------------------------------------------------------- */

export function WorkstationShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useDeskStats();
  return (
    <>
      <div className={styles.page}>{children}</div>
      <footer>
        <div className={styles.foot}>
          <span>
            © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
          </span>
          <Socials className={styles.footLinks} />
        </div>
        <div className={styles.taskbar}>
          <TransitionLink to="/" className={styles.start} aria-label={`${profile.name}, home`}>
            <PixelIcon name="logo" scale={2} />
            {splitName(profile.name)[0]}
          </TransitionLink>
          <SiteNav className={styles.tasks} linkClassName={styles.task} />
          <p className={styles.tray}>
            <span>
              <span className="visually-hidden">API latency: </span>api {live.ms !== null ? `${live.ms}ms` : live.api}
            </span>
            {live.city && <span>{live.city}</span>}
            <span>
              <span className="visually-hidden">Time in Kathmandu: </span>
              {live.clock ?? "--:--"}
            </span>
          </p>
        </div>
      </footer>
    </>
  );
}

export function WorkstationHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useDeskStats();
  const pitchOn = isPitchEnabled();
  const { raise, bind } = useWindows(INITIAL);
  const [tab, setTab] = useState<TabId>("about");
  const [selected, setSelected] = useState(0);
  const project = projects[selected] ?? projects[0];
  const win = (id: WinId, icon: PixelIconName) => ({
    id,
    classes: WIN_CLASSES,
    className: styles[id],
    lead: <PixelIcon name={icon} scale={1.25} />,
    closeMark: "×",
    ...bind(id),
  });

  return (
    <div className={styles.desk}>
      <h1 className="visually-hidden">{profile.name}</h1>

      <nav className={styles.icons} aria-label="Desktop">
        <button type="button" className={styles.icon} onClick={() => (setTab("about"), raise("welcome"))}>
          <PixelIcon name="person" scale={2.5} />
          <span className={styles.iconLabel}>About</span>
        </button>
        <button type="button" className={styles.icon} onClick={() => raise("work")}>
          <PixelIcon name="folder" scale={2.5} />
          <span className={styles.iconLabel}>Projects</span>
        </button>
        <button type="button" className={styles.icon} onClick={() => raise("monitor")}>
          <PixelIcon name="chart" scale={2.5} />
          <span className={styles.iconLabel}>Monitor</span>
        </button>
        <TransitionLink to="/pitch" className={styles.icon}>
          <PixelIcon name="bot" scale={2.5} />
          <span className={styles.iconLabel}>Pitch Me</span>
        </TransitionLink>
        <TransitionLink to="/contact" className={styles.icon}>
          <PixelIcon name="mail" scale={2.5} />
          <span className={styles.iconLabel}>Mail</span>
        </TransitionLink>
      </nav>

      <DeskWindow title={`Welcome — ${profile.name}`} {...win("welcome", "person")}>
        <Tabs
          active={tab}
          onChange={setTab}
          panels={{
            about: (
              <div className={styles.info}>
                <Portrait className={styles.portrait} width={120} height={146} />
                <div>
                  <p className={styles.name}>{profile.name}</p>
                  <p className={styles.role}>
                    {profile.role} · {profile.location}
                  </p>
                  <p>{profile.summary}</p>
                  <div className={styles.actions}>
                    <TransitionLink to="/pitch" className={`${styles.btn} ${styles.btnPrimary}`}>
                      {pitchOn ? "Pitch Me…" : "See Pitch Me…"}
                    </TransitionLink>
                    <TransitionLink to="/contact" className={styles.btn}>
                      Write to me…
                    </TransitionLink>
                  </div>
                </div>
              </div>
            ),
            experience: <CareerList career={career} className={styles.careerList} />,
            skills: <SkillGroups skills={skills} className={styles.skillGroups} tagClassName={styles.tags} />,
            you: (
              <div className={styles.you}>
                <p>
                  {live.city ? (
                    <>
                      You&rsquo;re in <b>{live.city}</b>
                      {live.weather ? ` (${live.weather})` : ""}.{" "}
                    </>
                  ) : null}
                  It&rsquo;s {live.clock ?? "--:--"} in Kathmandu. Working hours, 09:00–18:00 local:
                </p>
                <Hours city={live.city} offset={live.offset} />
                <p>
                  {live.overlap ? (
                    <>
                      That&rsquo;s about <b>{live.overlap} hours</b> of overlap.
                    </>
                  ) : (
                    "I reply within a day, whatever the time zone."
                  )}
                </p>
              </div>
            ),
          }}
        />
      </DeskWindow>

      {project && (
        <DeskWindow title="Projects" {...win("work", "folder")}>
          <div className={styles.split}>
            <ul className={styles.files} aria-label="Projects">
              {projects.map((p, i) => (
                <li key={p.slug}>
                  <button type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>
                    <PixelIcon name="folder" scale={1.25} />
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
            <div className={styles.detail} aria-live="polite">
              <p className={styles.mono}>{project.category}</p>
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
              <h4>Stack</h4>
              <Tags items={project.stack} label={`${project.name} stack`} className={styles.tags} />
              <h4>Case study</h4>
              <p>
                {project.case_study
                  ? "Problem → what I built → architecture → numbers → what I'd change."
                  : "Being written. The summary and stack are above."}
              </p>
              <TransitionLink to={`/work/${project.slug}`} className={`${styles.btn} ${styles.btnPrimary}`}>
                Open {project.name}
              </TransitionLink>
            </div>
          </div>
        </DeskWindow>
      )}

      <DeskWindow title="System Monitor" {...win("monitor", "chart")}>
        <LineChart samples={live.samples} />
        <dl className={styles.stats}>
          <div>
            <dt>Latency</dt>
            <dd>{live.ms !== null ? `${live.ms} ms` : live.api}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{live.apiStatus}</dd>
          </div>
          <div>
            <dt>Kathmandu</dt>
            <dd>{live.clock ?? "--:--"}</dd>
          </div>
          <div>
            <dt>Overlap</dt>
            <dd>{live.overlap ? `${live.overlap} h` : "—"}</dd>
          </div>
        </dl>
      </DeskWindow>
    </div>
  );
}
