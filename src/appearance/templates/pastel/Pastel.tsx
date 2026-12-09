import "./pastel.css";

import type { ReactNode } from "react";

import { TransitionLink } from "../../../components/motion/TransitionLink";
import { currentRole } from "../../../components/sections/careerUtils";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, SkillGroups } from "../shared/Bits";
import { DeskBars } from "../shared/DeskBars";
import { DeskWindow } from "../shared/DeskWindow";
import { Hours } from "../shared/Hours";
import { splitName } from "../shared/names";
import { PixelIcon } from "../shared/PixelIcon";
import { Portrait } from "../shared/Portrait";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useDeskStats } from "../shared/useDeskStats";
import { useWindows, type WinState } from "../shared/useWindows";
import styles from "./Pastel.module.css";

type WinId = "hello" | "work" | "about";

const INITIAL: Record<WinId, WinState> = {
  hello: { open: true, z: 2, pos: null },
  work: { open: true, z: 1, pos: null },
  about: { open: false, z: 0, pos: null },
};

const WIN_CLASSES = {
  win: styles.win,
  focus: styles.focus,
  titleBar: styles.titleBar,
  title: styles.title,
  close: styles.close,
  body: styles.body,
};

export function PastelShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useDeskStats();
  return (
    <>
      <header className={styles.menu}>
        <TransitionLink to="/" className={styles.brand} aria-label={`${profile.name}, home`}>
          <PixelIcon name="logo" scale={2} />
          {splitName(profile.name)[0].toLowerCase()}
        </TransitionLink>
        <span className={styles.api}>
          <span className="visually-hidden">API latency: </span>api {live.ms !== null ? `${live.ms}ms` : live.api}
        </span>
        <SiteNav className={styles.menuNav} linkClassName={styles.menuItem} />
        <p className={styles.menuRight}>
          {live.city && <span>{live.city} · </span>}
          {live.weather && <span>{live.weather} · </span>}
          <span>
            Kathmandu <span className="visually-hidden">time: </span>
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

export function PastelHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useDeskStats();
  const pitchOn = isPitchEnabled();
  const { raise, bind } = useWindows(INITIAL);
  const [first] = splitName(profile.name);
  const now = currentRole(career) ?? career[0];
  const askAbout = projects[0]?.stack.slice(0, 3).join(", ");
  const win = (id: WinId) => ({ id, classes: WIN_CLASSES, className: styles[id], closeFirst: true, ...bind(id) });

  return (
    <div className={styles.desk}>
      <h1 className="visually-hidden">{profile.name}</h1>

      <figure className={styles.polaroid}>
        <span className={styles.tape} aria-hidden="true" />
        <Portrait className={styles.portrait} width={150} height={160} />
        <figcaption>
          {first}, {profile.location.split(",")[0]}
        </figcaption>
      </figure>

      <aside className={styles.sticky} aria-label="A note">
        {now && <p>now: building APIs at {now.company}</p>}
        {askAbout && <p>ask me about {askAbout}</p>}
      </aside>

      <DeskWindow title="hello.txt" {...win("hello")}>
        <p className={styles.hi}>Hi, I&rsquo;m {first}.</p>
        <p>{profile.summary}</p>
        <div className={styles.btns}>
          <TransitionLink to="/pitch" className={`${styles.btn} ${styles.pri}`}>
            {pitchOn ? "Pitch me" : "See Pitch Me"}
          </TransitionLink>
          <TransitionLink to="/contact" className={styles.btn}>
            Say hello
          </TransitionLink>
          <button type="button" className={styles.btn} onClick={() => raise("about")}>
            More about me
          </button>
        </div>
      </DeskWindow>

      <DeskWindow title="projects" {...win("work")}>
        <ul className={styles.cards} aria-label="Projects">
          {projects.map((p) => (
            <li key={p.slug}>
              <TransitionLink to={`/work/${p.slug}`} className={styles.pcard}>
                <PixelIcon name="folder" scale={2.5} />
                <b>{p.name}</b>
                <span>{p.category}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </DeskWindow>

      <DeskWindow title="about.txt" {...win("about")}>
        <SkillGroups skills={skills} className={styles.skills} tagClassName={styles.tags} />
        <h3 className={styles.expHead}>Experience</h3>
        <CareerList career={career} className={styles.career} />
      </DeskWindow>

      <section className={`${styles.widget} ${styles.latency}`} aria-label="API latency, live">
        <p className={styles.wt} aria-hidden="true">
          latency · live
        </p>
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
      </section>

      <section className={`${styles.widget} ${styles.hours}`} aria-label="Our working hours">
        <p className={styles.wt} aria-hidden="true">
          our working hours · utc
        </p>
        <Hours city={live.city} offset={live.offset} className={styles.hrs} />
        <p>
          {live.overlap && live.city
            ? `${live.overlap} hours overlap with ${live.city}`
            : "09:00–18:00 in Kathmandu (UTC+5:45); I reply within a day."}
        </p>
      </section>

      <nav className={styles.dock} aria-label="Dock">
        <button type="button" className={styles.ic} onClick={() => raise("hello")}>
          <PixelIcon name="doc" scale={2.5} />
          <span className={styles.lab}>hello</span>
        </button>
        <button type="button" className={styles.ic} onClick={() => raise("work")}>
          <PixelIcon name="folder" scale={2.5} />
          <span className={styles.lab}>projects</span>
        </button>
        <TransitionLink to="/pitch" className={styles.ic}>
          <PixelIcon name="bot" scale={2.5} />
          <span className={styles.lab}>pitch</span>
        </TransitionLink>
        <TransitionLink to="/contact" className={styles.ic}>
          <PixelIcon name="mail" scale={2.5} />
          <span className={styles.lab}>mail</span>
        </TransitionLink>
        <button type="button" className={styles.ic} onClick={() => raise("about")}>
          <PixelIcon name="person" scale={2.5} />
          <span className={styles.lab}>about</span>
        </button>
      </nav>
    </div>
  );
}
