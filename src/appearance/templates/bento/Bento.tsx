import "./bento.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useLiveStats } from "../shared/useLiveStats";
import styles from "./Bento.module.css";

/** The tagline with the two words before " and " in the accent ("… <stay up> and …"). */
function Headline({ text }: { text: string }) {
  const and = text.indexOf(" and ");
  if (and < 0) return <>{text}</>;
  const head = text.slice(0, and);
  const last = head.lastIndexOf(" ");
  const cut = last > 0 ? head.lastIndexOf(" ", last - 1) : -1;
  if (cut < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, cut + 1)}
      <span>{head.slice(cut + 1)}</span>
      {text.slice(and)}
    </>
  );
}

/** 18 latency bars, scaled like the design (the number itself is shown as text nearby). */
function Bars({ samples, className }: { samples: number[]; className?: string }) {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1] || 1;
  const max = Math.max(20, Math.min(Math.max(...samples, 1), median * 3));
  const shown = samples.slice(-18);
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => {
        const value = shown[i - (18 - shown.length)];
        return <i key={i} style={{ height: value ? `${Math.min(100, 8 + (92 * value) / max)}%` : "5%" }} />;
      })}
    </span>
  );
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("");

export function BentoShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  return (
    <>
      <Container className={`${styles.page} ${styles.top}`}>
        <header className={styles.header}>
        <TransitionLink to="/" className={styles.logo} aria-label={`${profile.name}, home`}>
          <span aria-hidden="true">{initials(profile.name)}</span>
        </TransitionLink>
        <SiteNav className={styles.nav} linkClassName={styles.navLink} />
        <TransitionLink to="/contact" className={styles.hire}>
          Hire me
        </TransitionLink>
        </header>
      </Container>
      {children}
      <Container className={styles.page}>
        <footer className={styles.ft}>
          <span>
            © {new Date().getFullYear()} {profile.name} · {profile.location.split(",")[0]} · UTC+5:45
          </span>
          <Socials className={styles.ftLinks} />
        </footer>
      </Container>
    </>
  );
}

const AGENTS = [
  ["🔎", "researcher", "reads the web about the company"],
  ["🧩", "matchmaker", "matches it to my real projects"],
  ["✍️", "writer", "writes a three-sentence pitch"],
] as const;

export function BentoHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useLiveStats();
  const pitchOn = isPitchEnabled();
  const latest = live.samples.at(-1);
  const ping = live.apiStatus === "online" && latest !== undefined ? latest : null;

  return (
    <Container className={`${styles.page} ${styles.bento}`}>
      <section className={`${styles.c} ${styles.hero} ${styles.s2} ${styles.r2}`} aria-labelledby="bento-title">
        <small>
          {profile.role} · {profile.location}
        </small>
        <h1 id="bento-title">
          <Headline text={profile.tagline} />
        </h1>
        <p>{profile.summary}</p>
        <div>
          <TransitionLink to="/pitch" className={`${styles.btn} ${styles.l}`}>
            {pitchOn ? "Let AI pitch me" : "See Pitch Me"} <span aria-hidden="true">→</span>
          </TransitionLink>
          <TransitionLink to="/work" className={`${styles.btn} ${styles.g}`}>
            See work
          </TransitionLink>
        </div>
      </section>

      <section className={`${styles.c} ${styles.ping}`} aria-labelledby="bento-ping">
        <h2 id="bento-ping" className={styles.small}>
          <span aria-hidden="true">● </span>API latency
        </h2>
        <p className={styles.big}>
          {ping ?? live.api}
          {ping !== null && <em>ms</em>}
        </p>
        <Bars samples={live.samples} className={styles.bars} />
      </section>

      <section className={`${styles.c} ${styles.clock}`} aria-labelledby="bento-clock">
        <h2 id="bento-clock" className={styles.small}>
          Kathmandu
        </h2>
        <p className={styles.big}>{live.clock ?? "--:--"}</p>
        <p>
          You're in {live.city ?? "–"} · {live.overlap ?? "–"}h overlap
        </p>
      </section>

      <section className={`${styles.c} ${styles.s2} ${styles.act}`} aria-labelledby="bento-agents">
        <h2 id="bento-agents" className={styles.small}>
          <TransitionLink to="/pitch" className={styles.stretch}>
            agents.pipeline<span className="visually-hidden">: open Pitch Me</span>
          </TransitionLink>
        </h2>
        <ol className={styles.agents}>
          {AGENTS.map(([icon, name, task]) => (
            <li key={name}>
              <span className={styles.ico} aria-hidden="true">
                {icon}
              </span>
              <b>{name}</b>
              <small>{task}</small>
            </li>
          ))}
        </ol>
      </section>

      <h2 className="visually-hidden">Projects</h2>
      {projects.map((project, i) => (
        <article
          key={project.slug}
          id={i === 0 ? "work" : undefined}
          className={`${styles.c} ${styles.proj} ${styles.act} ${i === 0 ? styles.s2 : ""}`}
        >
          <span className={styles.arr} aria-hidden="true">
            ↗
          </span>
          <small>{project.category}</small>
          <h3>
            <TransitionLink to={`/work/${project.slug}`} className={styles.stretch}>
              {project.name}
            </TransitionLink>
          </h3>
          <p>{project.summary}</p>
          <ul className={styles.tags} aria-label={`${project.name} stack`}>
            {project.stack.slice(0, 4).map((item) => (
              <li key={item}>{item}</li>
            ))}
            {project.stack.length > 4 && <li>+{project.stack.length - 4}</li>}
          </ul>
        </article>
      ))}

      <section className={`${styles.c} ${styles.s2}`} id="stack" aria-labelledby="bento-stack">
        <h2 id="bento-stack" className={styles.small}>
          stack
        </h2>
        <div className={styles.skills}>
          {skills.map((group) => (
            <div key={group.title} className={styles.grp}>
              <h3>{group.title}</h3>
              <p>{group.description}</p>
              <ul className={styles.tags} aria-label={`${group.title} skills`}>
                {group.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.c} aria-labelledby="bento-career">
        <h2 id="bento-career" className={styles.small}>
          career
        </h2>
        <ol className={styles.career}>
          {career.map((entry) => (
            <li key={`${entry.role}-${entry.company}-${entry.period}`}>
              <span className={styles.when}>{entry.period}</span>
              <div>
                <b>{entry.role}</b>
                <span>{entry.company}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.c} ${styles.cta}`} id="contact" aria-labelledby="bento-cta">
        <small>open to work</small>
        <h2 id="bento-cta">Let's build something that stays up.</h2>
        <TransitionLink to="/contact" className={styles.btn}>
          Email me <span aria-hidden="true">→</span>
        </TransitionLink>
      </section>
    </Container>
  );
}
