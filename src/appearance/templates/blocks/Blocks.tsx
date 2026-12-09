import "./blocks.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { ContactForm } from "../../../components/sections/ContactForm";
import { currentRole } from "../../../components/sections/careerUtils";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, SkillGroups, Tags } from "../shared/Bits";
import { pad2, splitName } from "../shared/names";
import { Portrait } from "../shared/Portrait";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { type LiveStats, useLiveStats } from "../shared/useLiveStats";
import styles from "./Blocks.module.css";
import { BlocksIcon } from "./BlocksIcon";

/** "3ms" when a sample exists, otherwise the plain status ("checking…", "offline"). */
function latency(live: LiveStats): string {
  const latest = live.samples.at(-1);
  return latest === undefined ? live.api : `${latest}ms`;
}

/** The last 18 latency samples as bars, the newest one in the accent (decorative). */
function LiveBars({ samples }: { samples: number[] }) {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1] || 1;
  const max = Math.max(20, Math.min(Math.max(...samples, 1), median * 3));
  const bars = Array.from({ length: 18 }, (_, i) => samples[i - (18 - samples.length)]);
  return (
    <span className={styles.bars} aria-hidden="true">
      {bars.map((value, i) => (
        <i key={i} style={{ height: value ? `${Math.min(100, 6 + (94 * value) / max)}%` : "4%" }} />
      ))}
    </span>
  );
}

const ARROW = (
  <svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true" focusable="false">
    <path d="M9 31 L30 10 M13 10 H30 V27" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="square" />
  </svg>
);

export function BlocksShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useLiveStats();
  return (
    <>
      <Container>
        <header className={styles.header}>
          <TransitionLink to="/" className={styles.logo}>
            {profile.name}
          </TransitionLink>
          <SiteNav className={styles.nav} linkClassName={styles.navLink} />
          <span className={styles.live}>
            <i aria-hidden="true" />
            API {latency(live)}
          </span>
        </header>
      </Container>
      {children}
      <Container>
        <footer className={styles.footer}>
          <span>
            © {new Date().getFullYear()} {profile.name} · {profile.location} · UTC+5:45
          </span>
          <Socials className={styles.footLinks} withEmail={false} />
        </footer>
      </Container>
    </>
  );
}

export function BlocksHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useLiveStats();
  const [first, last] = splitName(profile.name);
  const now = currentRole(career);
  const pitchOn = isPitchEnabled();

  return (
    <Container>
      <section className={styles.hero} aria-labelledby="hero-heading">
        <h1 id="hero-heading" className={styles.name}>
          <span>{first}</span>
          {last && <span className={styles.outline}>{last}</span>}
        </h1>
        <div className={styles.pic}>
          <Portrait className={styles.portrait} width={200} height={250} />
          <span className={styles.cap}>
            {profile.location} · <span className="visually-hidden">local time </span>
            {live.clock ?? "--:--"}
          </span>
        </div>
        <p className={styles.intro}>
          {profile.role}
          {now && (
            <>
              {" "}
              at <b>{now.company}</b>
            </>
          )}
          . {profile.tagline}
        </p>
        <div className={styles.ctaRow}>
          <TransitionLink to="/work" className={`${styles.btn} ${styles.btnDark}`}>
            See the work
          </TransitionLink>
          <TransitionLink to="/pitch" className={`${styles.btn} ${styles.btnAccent}`}>
            {pitchOn ? "Get a pitch written" : "See Pitch Me"}
          </TransitionLink>
        </div>
      </section>

      <ul className={styles.strip} aria-label="Live numbers">
        <li>
          <span className={styles.k}>API latency</span>
          <span className={styles.v}>{latency(live)}</span>
          <LiveBars samples={live.samples} />
        </li>
        <li>
          <span className={styles.k}>You're in</span>
          <span className={`${styles.v} ${styles.vSmall}`}>{live.city ?? "—"}</span>
        </li>
        <li>
          <span className={styles.k}>Shared hours</span>
          <span className={styles.v}>{live.overlap ? `${live.overlap}h` : "—"}</span>
        </li>
        <li className={styles.stripDark}>
          <span className={styles.k}>Pitch Me · three agents</span>
          <ol className={styles.agents} aria-label="Agents">
            <li>
              <BlocksIcon name="mag" />
              <b>research</b>
            </li>
            <li>
              <BlocksIcon name="link" />
              <b>match</b>
            </li>
            <li>
              <BlocksIcon name="pen" />
              <b>write</b>
            </li>
          </ol>
          <TransitionLink to="/pitch" className={`${styles.k} ${styles.stretch}`}>
            {pitchOn ? "Run it" : "See Pitch Me"} <span aria-hidden="true">→</span>
          </TransitionLink>
        </li>
      </ul>

      <section className={styles.rows} aria-labelledby="work-heading">
        <h2 id="work-heading">Selected work · {pad2(projects.length)}</h2>
        <ol>
          {projects.map((project, i) => (
            <li key={project.slug} className={styles.row}>
              <span className={styles.no} aria-hidden="true">
                {pad2(i + 1)}
              </span>
              <div>
                <h3>
                  <TransitionLink to={`/work/${project.slug}`} className={styles.stretch}>
                    {project.name}
                  </TransitionLink>
                </h3>
                <span className={styles.k}>{project.category}</span>
              </div>
              <div>
                <p>{project.summary}</p>
                <Tags items={project.stack} max={4} label={`${project.name} stack`} className={styles.tags} />
              </div>
              <span className={styles.arrow}>{ARROW}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.two}>
        <section className={styles.bx} aria-labelledby="toolbox-heading">
          <h2 id="toolbox-heading">Toolbox</h2>
          <SkillGroups skills={skills} className={styles.skills} tagClassName={styles.tags} />
        </section>
        <section className={`${styles.bx} ${styles.bxDark}`} aria-labelledby="experience-heading">
          <h2 id="experience-heading">Experience</h2>
          <CareerList career={career} className={styles.career} />
        </section>
      </div>

      <section className={styles.contact} aria-labelledby="contact-heading">
        <div className={styles.contactL}>
          <h2 id="contact-heading">
            Write
            <br />
            to me.
          </h2>
          <p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
          <Socials className={styles.contactLinks} withEmail={false} />
        </div>
        <div className={styles.contactR}>
          <ContactForm />
          <p className={styles.more}>
            <TransitionLink to="/contact">More ways to reach me</TransitionLink>
          </p>
        </div>
      </section>
    </Container>
  );
}
