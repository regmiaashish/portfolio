import "./brutal.css";

import { Fragment, type ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, SkillGroups, Tags } from "../shared/Bits";
import { pad2, splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { type LiveStats, useLiveStats } from "../shared/useLiveStats";
import styles from "./Brutal.module.css";

/** "7ms" when a sample exists, otherwise the plain status ("checking…", "offline"). */
function latency(live: LiveStats): string {
  const latest = live.samples.at(-1);
  return latest === undefined ? live.api : `${latest}ms`;
}

/** The last 18 latency samples as bars (decorative; the number is shown next to them). */
function LiveBars({ samples }: { samples: number[] }) {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1] || 1;
  const max = Math.max(20, Math.min(Math.max(...samples, 1), median * 3));
  const bars = Array.from({ length: 18 }, (_, i) => samples[i - (18 - samples.length)]);
  return (
    <span className={styles.bars} aria-hidden="true">
      {bars.map((value, i) => (
        <i key={i} style={{ height: value ? `${Math.min(100, 8 + (92 * value) / max)}%` : "5%" }} />
      ))}
    </span>
  );
}

/** "I build backends that stay up and AI that ships." → the two highlighted phrases. */
function Headline({ text }: { text: string }) {
  const m = /^(.*?\bthat )(.+?)( and .*?\bthat )(\S+)$/i.exec(text);
  if (m) {
    return (
      <>
        {m[1]}
        <span className={styles.hl}>{m[2]}</span>
        {m[3]}
        <span className={styles.hl2}>{m[4]}</span>
      </>
    );
  }
  const cut = text.lastIndexOf(" ");
  if (cut < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, cut + 1)}
      <span className={styles.hl2}>{text.slice(cut + 1)}</span>
    </>
  );
}

function Marquee() {
  const { skills } = useContent().content;
  const words = [...new Set(skills.flatMap((group) => group.skills))];
  const run = words.map((word) => (
    <Fragment key={word}>
      {word} <span className={styles.star}>✦</span>{" "}
    </Fragment>
  ));
  return (
    <div className={styles.mq} aria-hidden="true">
      <div>
        {run}
        {run}
        {run}
        {run}
      </div>
    </div>
  );
}

export function BrutalShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const [first] = splitName(profile.name);
  return (
    <>
      <Marquee />
      <Container>
        <header className={styles.header}>
          <TransitionLink to="/" className={`${styles.b} ${styles.logo}`} aria-label={`${profile.name}, home`}>
            {first}.
          </TransitionLink>
          <div className={styles.navRow}>
            <SiteNav className={styles.nav} linkClassName={`${styles.b} ${styles.navLink}`} />
            <TransitionLink to="/contact" className={`${styles.b} ${styles.btn} ${styles.accent} ${styles.hire}`}>
              Hire me
            </TransitionLink>
          </div>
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

export function BrutalHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useLiveStats();
  const pitchOn = isPitchEnabled();

  return (
    <Container>
      <section className={styles.hero} aria-labelledby="hero-heading">
        <h1 id="hero-heading">
          <Headline text={profile.tagline} />
        </h1>
        <p>{profile.summary}</p>
        <div className={styles.ctas}>
          <TransitionLink to="/work" className={`${styles.b} ${styles.btn} ${styles.dark}`}>
            See my work <span aria-hidden="true">↓</span>
          </TransitionLink>
          <TransitionLink to="/pitch" className={`${styles.b} ${styles.btn} ${styles.accent}`}>
            {pitchOn ? "Pitch me" : "See Pitch Me"} <span aria-hidden="true">⚡</span>
          </TransitionLink>
        </div>
        <p className={`${styles.b} ${styles.stk}`}>
          API live<b>{latency(live)}</b>
        </p>
      </section>

      <ul className={styles.three} aria-label="Live numbers">
        <li className={`${styles.b} ${styles.k30}`}>
          <span className={styles.kk}>API latency</span>
          <span className={styles.num}>{latency(live)}</span>
          <LiveBars samples={live.samples} />
        </li>
        <li className={styles.b}>
          <span className={styles.kk}>Kathmandu time</span>
          <span className={styles.num}>{live.clock ?? "--:--"}</span>
          <span className={styles.strong}>
            {live.city ? `You: ${live.city}` : "UTC+5:45"}
            {live.overlap ? ` · ${live.overlap}h overlap` : ""}
          </span>
        </li>
        <li className={`${styles.b} ${styles.lift}`}>
          <span className={styles.kk}>3 AI agents pitch me</span>
          <ol className={styles.agents} aria-label="Agents">
            <li>
              <span aria-hidden="true">🔎</span>
              researcher
            </li>
            <li>
              <span aria-hidden="true">🧩</span>
              matchmaker
            </li>
            <li>
              <span aria-hidden="true">✍️</span>
              writer
            </li>
          </ol>
          <TransitionLink to="/pitch" className={`${styles.strong} ${styles.stretch}`}>
            {pitchOn ? "Click to run" : "See how it works"} <span aria-hidden="true">→</span>
          </TransitionLink>
        </li>
      </ul>

      <section aria-labelledby="work-heading">
        <h2 id="work-heading" className={styles.h2}>
          Projects <span aria-hidden="true">↓</span>
        </h2>
        <ol className={styles.pg}>
          {projects.map((project, i) => (
            <li key={project.slug} className={`${styles.b} ${styles.pc} ${styles.lift}`}>
              <div className={styles.top}>
                <span>{pad2(i + 1)}</span>
                <span>{project.category}</span>
              </div>
              <div className={styles.bd}>
                <h3>
                  <TransitionLink to={`/work/${project.slug}`} className={styles.stretch}>
                    {project.name}
                  </TransitionLink>
                </h3>
                <p>{project.summary}</p>
                <Tags items={project.stack} max={5} label={`${project.name} stack`} className={styles.tags} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-heading">
        <h2 id="about-heading" className={styles.h2}>
          About <span aria-hidden="true">↓</span>
        </h2>
        <div className={styles.two}>
          <div className={styles.b}>
            <SkillGroups skills={skills} className={styles.skills} tagClassName={styles.tags} />
          </div>
          <div className={styles.b}>
            <CareerList career={career} className={styles.career} />
          </div>
        </div>
      </section>

      <section className={`${styles.b} ${styles.end}`} aria-labelledby="end-heading">
        <h2 id="end-heading">
          Got a backend job<span>?</span>
        </h2>
        <TransitionLink to="/contact" className={`${styles.b} ${styles.btn} ${styles.accent}`}>
          Email me
        </TransitionLink>
        <TransitionLink to="/pitch" className={`${styles.b} ${styles.btn}`}>
          {pitchOn ? "Let AI pitch me" : "See Pitch Me"}
        </TransitionLink>
      </section>
    </Container>
  );
}
