import "./desktop.css";

import type { ReactNode } from "react";

import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, SkillGroups } from "../shared/Bits";
import { DeskBars } from "../shared/DeskBars";
import { DeskWindow } from "../shared/DeskWindow";
import { splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useDeskStats } from "../shared/useDeskStats";
import { useWindows, type WinState } from "../shared/useWindows";
import styles from "./Desktop.module.css";

type WinId = "about" | "work" | "ping" | "pitch" | "skills" | "mail";

const ORDER: WinId[] = ["about", "work", "ping", "pitch", "skills", "mail"];

const INITIAL: Record<WinId, WinState> = {
  about: { open: true, z: 5, pos: null },
  work: { open: true, z: 2, pos: null },
  ping: { open: true, z: 3, pos: null },
  pitch: { open: true, z: 4, pos: null },
  skills: { open: false, z: 0, pos: null },
  mail: { open: false, z: 0, pos: null },
};

const WIN_CLASSES = {
  win: styles.win,
  focus: styles.focus,
  titleBar: styles.titleBar,
  title: styles.title,
  close: styles.close,
  body: styles.body,
};

/** The two traffic lights after the close one: decoration, as in the design. */
const LIGHTS = (
  <span className={styles.lights} aria-hidden="true">
    <i />
    <i />
  </span>
);

/** An emoji used as an icon: decorative, the label says what it is. */
function Glyph({ children }: { children: string }) {
  return (
    <span className={styles.glyph} aria-hidden="true">
      {children}
    </span>
  );
}

export function DesktopShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useDeskStats();
  return (
    <>
      <header className={styles.menu}>
        <TransitionLink to="/" className={styles.brand}>
          <span aria-hidden="true">◆ </span>
          {splitName(profile.name)[0]}OS
        </TransitionLink>
        <SiteNav className={styles.menuNav} linkClassName={styles.menuItem} />
        <p className={styles.menuRight}>
          <span className={styles.acc}>
            <span aria-hidden="true">● </span>
            <span className="visually-hidden">API latency: </span>
            {live.ms !== null ? `${live.ms}ms` : live.api}
          </span>
          {live.city && (
            <span>
              {live.city}
              {live.weather ? ` · ${live.weather}` : ""}
            </span>
          )}
          <span>
            <span className="visually-hidden">Time in Kathmandu: </span>
            {live.clock ?? "--:--"}
          </span>
        </p>
      </header>
      {children}
      <footer className={styles.foot}>
        <span>
          © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
        </span>
        <Socials className={styles.footLinks} />
      </footer>
    </>
  );
}

export function DesktopHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useDeskStats();
  const pitchOn = isPitchEnabled();
  const { wins, topZ, raise, bind } = useWindows(INITIAL);
  const [first] = splitName(profile.name);
  const titles: Record<WinId, string> = {
    about: "about.txt",
    work: `projects — ${projects.length} items`,
    ping: "ping.app",
    pitch: "pitch.exe",
    skills: "skills.cfg",
    mail: "contact",
  };
  const win = (id: WinId) => ({
    id,
    title: titles[id],
    classes: WIN_CLASSES,
    className: styles[id],
    closeFirst: true,
    lead: LIGHTS,
    ...bind(id),
  });

  return (
    <div className={styles.desk}>
      <h1 className="visually-hidden">{profile.name}</h1>

      <nav className={styles.icons} aria-label="Desktop">
        <button type="button" className={styles.icon} onClick={() => raise("about")}>
          <Glyph>📝</Glyph>
          about.txt
        </button>
        <button type="button" className={styles.icon} onClick={() => raise("work")}>
          <Glyph>📁</Glyph>
          projects
        </button>
        <button type="button" className={styles.icon} onClick={() => raise("ping")}>
          <Glyph>📡</Glyph>
          ping.app
        </button>
        <button type="button" className={styles.icon} onClick={() => raise("pitch")}>
          <Glyph>🤖</Glyph>
          pitch.exe
        </button>
        <button type="button" className={styles.icon} onClick={() => raise("mail")}>
          <Glyph>💌</Glyph>
          contact
        </button>
      </nav>

      <DeskWindow {...win("about")}>
        <p className={styles.hi}>Hi, I&rsquo;m {first}.</p>
        {profile.tagline && (
          <p>
            <b>{profile.tagline}</b>
          </p>
        )}
        <p>{profile.summary}</p>
        <CareerList career={career} className={styles.career} />
      </DeskWindow>

      <DeskWindow {...win("work")}>
        <ul className={styles.files} aria-label="Projects">
          {projects.map((p) => (
            <li key={p.slug}>
              <TransitionLink to={`/work/${p.slug}`} className={styles.file}>
                <Glyph>🗂️</Glyph>
                {p.name}
              </TransitionLink>
            </li>
          ))}
          <li>
            <button type="button" className={styles.file} onClick={() => raise("skills")}>
              <Glyph>⚙️</Glyph>
              skills.cfg
            </button>
          </li>
        </ul>
      </DeskWindow>

      <DeskWindow {...win("ping")}>
        <p className={styles.big}>
          {live.ms !== null ? (
            <>
              {live.ms}
              <small>ms</small>
            </>
          ) : (
            <small>{live.api}</small>
          )}
        </p>
        <DeskBars samples={live.samples} className={styles.bars} />
        <p className={styles.small}>GET /health · every 30s</p>
      </DeskWindow>

      <DeskWindow {...win("pitch")}>
        <p className={styles.first}>Three agents research a company and write you a pitch.</p>
        <ul className={styles.agents} aria-label="The agents">
          <li>
            <Glyph>🔎</Glyph>
            <b>researcher</b>
          </li>
          <li>
            <Glyph>🧩</Glyph>
            <b>matchmaker</b>
          </li>
          <li>
            <Glyph>✍️</Glyph>
            <b>writer</b>
          </li>
        </ul>
        <TransitionLink to="/pitch" className={styles.btn}>
          <span aria-hidden="true">▶ </span>
          {pitchOn ? "Run" : "See Pitch Me"}
        </TransitionLink>
      </DeskWindow>

      <DeskWindow {...win("skills")}>
        <SkillGroups skills={skills} className={styles.skillList} tagClassName={styles.tags} />
      </DeskWindow>

      <DeskWindow {...win("mail")}>
        <p className={styles.first}>Hiring for a backend or AI role?</p>
        <TransitionLink to="/contact" className={styles.btn}>
          <span aria-hidden="true">💌 </span>
          Write to me
        </TransitionLink>
        <Socials className={styles.socials} withEmail={false} />
      </DeskWindow>

      <nav className={styles.task} aria-label="Open windows">
        {ORDER.filter((id) => wins[id].open).map((id) => (
          <button
            key={id}
            type="button"
            className={styles.taskBtn}
            aria-pressed={wins[id].z === topZ}
            onClick={() => raise(id)}
          >
            {titles[id]}
          </button>
        ))}
      </nav>
    </div>
  );
}
