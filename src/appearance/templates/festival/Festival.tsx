import "./festival.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { useVisitorContext } from "../../../hooks/useVisitorContext";
import { isPitchEnabled } from "../../../lib/features";
import { LiveBars, Tags } from "../shared/Bits";
import { pad2, splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useLiveStats } from "../shared/useLiveStats";
import styles from "./Festival.module.css";

const MARQUEE = "OPEN TO WORK ✦ BACKEND ✦ AI THAT SHIPS ✦ FASTAPI ✦ PYTHON ✦ POSTGRES ✦ ".repeat(8);

export function FestivalShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  return (
    <>
      <header>
        <Container className={styles.header}>
          <TransitionLink to="/" className={styles.logo} aria-label={`${profile.name}, home`}>
            {splitName(profile.name)[0].toUpperCase()}
            <span aria-hidden="true">®</span>
          </TransitionLink>
          <SiteNav className={styles.nav} linkClassName={styles.navLink} />
          <TransitionLink to="/contact" className={styles.out}>
            Hire me
          </TransitionLink>
        </Container>
      </header>
      {children}
      <Container>
        <footer className={styles.ft}>
          <span>
            © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
          </span>
          <Socials className={styles.ftLinks} />
        </footer>
      </Container>
    </>
  );
}

export function FestivalHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useLiveStats();
  const visitor = useVisitorContext();
  const weather = visitor.status === "ready" ? visitor.data.weather?.description : null;
  const ms = live.samples.at(-1);
  const pitchOn = isPitchEnabled();
  const techCount = new Set(projects.flatMap((p) => p.stack)).size;
  const year = String(new Date().getFullYear()).slice(2);

  return (
    <>
      <Container className={styles.top}>
        <h1 className={styles.title}>
          Backends that
          <br /> stay up ’{year}
        </h1>
        <p className={styles.sticker}>
          API
          <b>{ms !== undefined ? `${ms}ms` : live.api}</b>
          <span className="visually-hidden"> latency from your browser, </span>
          LIVE NOW
        </p>
        <div className={styles.meta}>
          <p className={styles.date}>Kathmandu · UTC+5:45</p>
          <p className={styles.facts}>
            <b>
              {projects.length} projects · {techCount} technologies · 1 live API
            </b>
            <span>{profile.role} · AI that ships · open to work</span>
          </p>
        </div>
      </Container>

      <div className={styles.stripClip} aria-hidden="true">
        <div className={styles.strip}>
          <div>{MARQUEE}</div>
        </div>
      </div>

      <Container>
        <section aria-labelledby="fest-lineup">
          <div className={styles.sec}>
            <h2 id="fest-lineup">The lineup</h2>
            <TransitionLink to="/work" className={styles.secLink}>
              All {projects.length} <span aria-hidden="true">→</span>
            </TransitionLink>
          </div>
          <ul className={styles.lineup}>
            {projects.map((project, i) => (
              <li key={project.slug} className={`${styles.act} ${styles.lift}`}>
                <small>
                  {pad2(i + 1)} · {project.category}
                </small>
                <div>
                  {i === 0 && <span className={styles.badge}>Headliner</span>}
                  <h3>
                    <TransitionLink to={`/work/${project.slug}`} className={styles.actLink}>
                      {project.name}
                    </TransitionLink>
                  </h3>
                </div>
                <Tags items={project.stack} max={3} label={`${project.name} stack`} className={styles.tags} />
              </li>
            ))}
            <li className={`${styles.act} ${styles.lift}`}>
              <small>{pad2(projects.length + 1)} · special guest</small>
              <h3>
                <TransitionLink to="/pitch" className={styles.actLink}>
                  Pitch me (3 AI agents)
                  {!pitchOn && <span className="visually-hidden"> (coming soon)</span>}
                </TransitionLink>
              </h3>
              <ol className={styles.agents} aria-label="The three agents">
                <li>
                  <span aria-hidden="true">🔎</span>researcher
                </li>
                <li>
                  <span aria-hidden="true">🧩</span>matchmaker
                </li>
                <li>
                  <span aria-hidden="true">✍️</span>writer
                </li>
              </ol>
            </li>
          </ul>
        </section>

        <section aria-labelledby="fest-live">
          <div className={styles.sec}>
            <h2 id="fest-live">Live now</h2>
            <span>{live.clock ?? "--:--"} NPT</span>
          </div>
          <ul className={styles.lineup}>
            <li className={styles.act}>
              <small>API latency</small>
              <p className={styles.big}>{live.api}</p>
              <LiveBars samples={live.samples} className={styles.bars} />
            </li>
            <li className={styles.act}>
              <small>You're in</small>
              <p className={styles.big}>{live.city ?? "—"}</p>
              <small>{weather ?? " "}</small>
            </li>
            <li className={styles.act}>
              <small>Shared working day</small>
              <p className={styles.big}>{live.overlap ? `${live.overlap} hours` : "—"}</p>
              <small>
                Kathmandu <span aria-hidden="true">↔</span>
                <span className="visually-hidden">and</span> {live.city ?? "you"}
              </small>
            </li>
          </ul>
        </section>

        <section aria-labelledby="fest-stages">
          <div className={styles.sec}>
            <h2 id="fest-stages">Stages</h2>
          </div>
          <ul className={styles.lineup}>
            {skills.map((group) => (
              <li key={group.title} className={styles.act}>
                <small>{group.description}</small>
                <h3>{group.title}</h3>
                <Tags items={group.skills} max={6} label={`${group.title} skills`} className={styles.tags} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="fest-shows">
          <div className={styles.sec}>
            <h2 id="fest-shows">Past shows</h2>
          </div>
          <ol className={styles.shows}>
            {career.map((entry) => (
              <li key={`${entry.role}-${entry.company}-${entry.period}`} className={styles.show}>
                <span>{entry.period}</span>
                <b>{entry.role}</b>
                <span>{entry.company}</span>
              </li>
            ))}
          </ol>
        </section>

        <TransitionLink to="/contact" className={styles.end}>
          Get in touch <span aria-hidden="true">→</span>
        </TransitionLink>
      </Container>
    </>
  );
}
