import "./calm.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, LiveBars, SkillGroups, Tags } from "../shared/Bits";
import { splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useLiveStats } from "../shared/useLiveStats";
import styles from "./Calm.module.css";

/** The hand-drawn underline under the accent word (decorative). */
function Swoosh() {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M3 15 C 55 3, 125 3, 197 11" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function latestMs(samples: number[]): number | undefined {
  return samples.at(-1);
}

export function CalmShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useLiveStats();
  const ms = latestMs(live.samples);
  return (
    <>
      <header>
        <Container className={styles.nav}>
          <TransitionLink to="/" className={styles.logo} aria-label={`${profile.name}, home`}>
            {splitName(profile.name)[0].toLowerCase()}
          </TransitionLink>
          <SiteNav className={styles.menu} linkClassName={styles.menuLink} />
          <TransitionLink to="/contact" className={styles.cart}>
            Hire me
            <b>
              <span className="visually-hidden">(API latency </span>
              {ms !== undefined ? `${ms} ms` : live.api}
              <span className="visually-hidden">)</span>
            </b>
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

export function CalmHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useLiveStats();
  const ms = latestMs(live.samples);
  const pitchOn = isPitchEnabled();

  return (
    <>
      <Container>
        <section className={styles.hero} aria-labelledby="calm-hero">
          <div>
            <p className={styles.eyebrow}>
              {profile.role} · {profile.location}
            </p>
            <h1 id="calm-hero" className={styles.title}>
              Calm backends,
              <br /> but make it{" "}
              <em>
                ship.
                <Swoosh />
              </em>
            </h1>
            <p className={styles.lead}>{profile.summary}</p>
            <div className={styles.actions}>
              <TransitionLink to="/pitch" className={styles.b1}>
                {pitchOn ? "Let AI pitch me" : "See Pitch Me"} <span aria-hidden="true">→</span>
              </TransitionLink>
              <TransitionLink to="/work" className={styles.b2}>
                See my work
              </TransitionLink>
            </div>
          </div>

          <aside className={styles.arch} aria-label="Live from my server">
            <span className={styles.seal}>
              open
              <br /> to work
            </span>
            <span className={styles.spark} style={{ top: "14%", right: "12%" }} aria-hidden="true">
              ✦
            </span>
            <span className={styles.spark} style={{ bottom: "26%", left: "10%", fontSize: 18 }} aria-hidden="true">
              ✦
            </span>
            <div className={styles.can}>
              <p className={styles.mono}>GET /health</p>
              <p className={styles.ms}>
                {ms !== undefined ? (
                  <>
                    {ms}
                    <small>ms</small>
                  </>
                ) : (
                  <small>{live.api}</small>
                )}
                <span className="visually-hidden"> API latency from your browser</span>
              </p>
              <LiveBars samples={live.samples} className={styles.bars} />
              <p className={styles.lab}>LIVE · KTM {live.clock ?? "--:--"}</p>
            </div>
            <span className={styles.price}>
              {live.overlap && live.city ? `${live.overlap}h overlap with ${live.city}` : "Kathmandu · UTC+5:45"}
            </span>
          </aside>
        </section>
      </Container>

      <section className={styles.band} aria-labelledby="calm-work">
        <Container>
          <div className={styles.bh}>
            <h2 id="calm-work">Pick a project</h2>
            <TransitionLink to="/work" className={styles.bhLink}>
              {projects.length} projects <span aria-hidden="true">→</span>
            </TransitionLink>
          </div>
          <ul className={styles.cards}>
            {projects.map((project, i) => (
              <li key={project.slug} className={styles.card}>
                {i === 0 && <span className={styles.flag}>Flagship</span>}
                <span className={styles.mini} aria-hidden="true">
                  {project.name.charAt(0)}
                </span>
                <div>
                  <h3>
                    <TransitionLink to={`/work/${project.slug}`} className={styles.cardLink}>
                      {project.name}
                    </TransitionLink>
                  </h3>
                  <small>{project.category}</small>
                  <p>{project.summary}</p>
                  <Tags items={project.stack} max={3} label={`${project.name} stack`} className={styles.tags} />
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container>
        <div className={styles.two}>
          <section aria-labelledby="calm-skills">
            <h2 id="calm-skills" className={styles.s}>
              What I'm good at
            </h2>
            <SkillGroups skills={skills} className={styles.skills} tagClassName={styles.tags} />
          </section>
          <section aria-labelledby="calm-career">
            <h2 id="calm-career" className={styles.s}>
              Where I've been
            </h2>
            <CareerList career={career} className={styles.career} />
          </section>
        </div>

        <section className={styles.cta} aria-labelledby="calm-cta">
          <div>
            <h2 id="calm-cta">
              Hiring? Let three agents <em>pitch me.</em>
            </h2>
            <p>
              Give them a company and a role. They research it, match it to my work and write you a short pitch,
              live.
            </p>
            <div className={styles.actions}>
              <TransitionLink to="/pitch" className={styles.b1}>
                {pitchOn ? "Run the agents" : "See Pitch Me"}
              </TransitionLink>
              <TransitionLink to="/contact" className={styles.b2}>
                Email me
              </TransitionLink>
            </div>
          </div>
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
        </section>
      </Container>
    </>
  );
}
