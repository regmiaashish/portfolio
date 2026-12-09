import "./swiss.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, LiveBars, Tags } from "../shared/Bits";
import { pad2 } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import styles from "./Swiss.module.css";
import { useSwissLive } from "./useSwissLive";

const pingText = (status: string, ping: number | null | undefined) =>
  status === "offline" ? "offline" : ping ? `${ping} ms` : "– ms";

export function SwissShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const health = useApiHealth();
  const clock = useClock("Asia/Kathmandu");
  return (
    <div className={styles.page}>
      <header>
        <Container>
          <div className={styles.top}>
            <TransitionLink to="/" className={styles.home}>
              {profile.name}
            </TransitionLink>
            <span>{profile.role}</span>
            <span>Kathmandu — {clock ?? "--:--"} NPT</span>
            <span className={styles.api}>
              API <span aria-hidden="true">●</span> {pingText(health.status, health.samples.at(-1))}
            </span>
          </div>
          <SiteNav className={styles.nav} linkClassName={styles.navLink} />
        </Container>
      </header>
      {children}
      <footer>
        <Container>
          <div className={styles.ft}>
            <span>
              © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
            </span>
            <Socials className={styles.ftLinks} withEmail={false} />
          </div>
        </Container>
      </footer>
    </div>
  );
}

/** "Backend & AI engineer" → ["Backend", "AI Engineer"]; one part when there is no & or /. */
function roleParts(role: string): string[] {
  const title = (s: string) => s.trim().replace(/\b\p{Ll}/gu, (c) => c.toUpperCase());
  return role
    .split(/\s*[&/]\s*/)
    .filter(Boolean)
    .map(title);
}

export function SwissHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useSwissLive();
  const pitchOn = isPitchEnabled();
  const technologies = new Set(projects.flatMap((p) => p.stack)).size;
  const parts = roleParts(profile.role);

  return (
    <div className={styles.page}>
      <Container>
        <h1 className={styles.title}>
          <span className="visually-hidden">{profile.name}, </span>
          {parts.map((part, i) => (
            <span key={part} className={styles.titleLine}>
              {part}
              <span className={styles.r} aria-hidden="true">
                {i < parts.length - 1 ? "/" : "."}
              </span>
            </span>
          ))}
        </h1>

        <div className={styles.row}>
          <p className={styles.lead}>
            {profile.tagline} {profile.summary}
          </p>
          <dl className={styles.nums}>
            <div>
              <dt>Projects</dt>
              <dd>{pad2(projects.length)}</dd>
            </div>
            <div>
              <dt>Technologies</dt>
              <dd>{technologies}</dd>
            </div>
            <div>
              <dt>Hours overlap with {live.city ?? "you"}</dt>
              <dd>{live.overlap ?? "–"}</dd>
            </div>
          </dl>
        </div>

        <section aria-labelledby="swiss-work">
          <h2 className={styles.h2}>
            <span id="swiss-work">Index of work</span>
            <span aria-hidden="true">{pad2(projects.length)}</span>
          </h2>
          <ol className={styles.idx}>
            {projects.map((project, i) => (
              <li key={project.slug}>
                <span className={styles.no} aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <TransitionLink to={`/work/${project.slug}`} className={styles.nm}>
                  {project.name}
                </TransitionLink>
                <span className={styles.ct}>{project.category}</span>
                <span className={styles.st}>{project.stack.slice(0, 3).join(", ")}</span>
                <span className={styles.ar} aria-hidden="true">
                  →
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="swiss-live">
          <h2 className={styles.h2}>
            <span id="swiss-live">Live systems</span>
            <span>Running now</span>
          </h2>
          <div className={styles.live}>
            <div className={styles.box}>
              <span>API latency</span>
              <b className={styles.big}>
                {live.apiStatus === "offline" ? "off" : (live.ping ?? "–")}
                <small> ms</small>
              </b>
              <LiveBars samples={live.samples} className={styles.bars} />
            </div>
            <div className={styles.box}>
              <span>Your location</span>
              <b className={styles.city}>{live.city ?? "Somewhere"}</b>
              <span>{live.weather ?? "—"}</span>
            </div>
            <TransitionLink to="/pitch" className={`${styles.box} ${styles.k30}`}>
              <span>Three agents → one pitch</span>
              <span className={styles.agents} aria-hidden="true">
                <b>researcher</b>
                <b>matchmaker</b>
                <b>writer</b>
              </span>
              <span className="visually-hidden">: a researcher, a matchmaker and a writer. </span>
              <span>{pitchOn ? "Try Pitch Me →" : "See Pitch Me →"}</span>
            </TransitionLink>
          </div>
        </section>

        <section aria-labelledby="swiss-cap">
          <h2 className={styles.h2}>
            <span id="swiss-cap">Capabilities</span>
          </h2>
          <div className={styles.cols}>
            {skills.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
                <Tags items={group.skills} label={`${group.title} skills`} className={styles.tags} />
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="swiss-exp">
          <h2 className={styles.h2}>
            <span id="swiss-exp">Experience</span>
          </h2>
          <CareerList career={career} className={styles.career} />
        </section>

        <section className={styles.end} aria-labelledby="swiss-end">
          <h2 id="swiss-end" className={styles.endKick}>
            Start a conversation
          </h2>
          <TransitionLink to="/contact" className={styles.bigLink}>
            Email <span aria-hidden="true">↗</span>
          </TransitionLink>
          <Socials className={styles.endLinks} withEmail={false} />
        </section>
      </Container>
    </div>
  );
}
