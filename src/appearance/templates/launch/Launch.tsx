import "./launch.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { currentRole } from "../../../components/sections/careerUtils";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useLiveStats, type LiveStats } from "../shared/useLiveStats";
import styles from "./Launch.module.css";

/**
 * The tagline as the design's two-line headline: "… <em>stay up</em> / and AI that ships."
 * Sliced from the original string, so the heading's text is exactly the tagline.
 */
function Headline({ text }: { text: string }) {
  const and = text.indexOf(" and ");
  const line1 = and > 0 ? text.slice(0, and) : text;
  const line2 = and > 0 ? text.slice(and + 1) : "";
  const last = line1.lastIndexOf(" ");
  const cut = last > 0 ? Math.max(line1.lastIndexOf(" ", last - 1), 0) : -1;
  if (last <= 0) return <>{text}</>;
  const at = cut > 0 && line2 ? cut : last;
  return (
    <>
      {line1.slice(0, at + 1)}
      <em>{line1.slice(at + 1)}</em>
      {line2 && (
        <>
          {" "}
          <br />
          {line2}
        </>
      )}
    </>
  );
}

/** The latest ping as a number (or the status word), for "<n> ms" displays. */
function pingValue(live: LiveStats): string | null {
  const latest = live.samples.at(-1);
  return live.apiStatus === "online" && latest !== undefined ? String(latest) : null;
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

export function LaunchShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const [first] = splitName(profile.name);
  return (
    <>
      <Container className={styles.page}>
        <header className={styles.header}>
        <TransitionLink to="/" className={styles.logo} aria-label={`${profile.name}, home`}>
          <i aria-hidden="true">◆</i>
          {first}
        </TransitionLink>
        <SiteNav className={styles.nav} linkClassName={styles.navLink} />
        <div className={styles.hr}>
          <TransitionLink to="/contact" className={styles.cta}>
            Hire me
          </TransitionLink>
        </div>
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

const SIDE = [
  ["✦", "Ask", "/about"],
  ["⚡", "Pitch Me", "/pitch"],
  ["▤", "Projects", "/work"],
  ["⚙", "Stack", "/about"],
  ["◷", "Career", "/resume"],
  ["✉", "Contact", "/contact"],
] as const;

export function LaunchHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useLiveStats();
  const now = currentRole(career);
  const pitchOn = isPitchEnabled();
  const [first] = splitName(profile.name);
  const ping = pingValue(live);

  return (
    <Container className={styles.page}>
      <section className={styles.hero} aria-labelledby="launch-title">
        <TransitionLink to="/pitch" className={styles.pill}>
          <b>{pitchOn ? "New" : "Soon"}</b>
          {pitchOn ? "Pitch Me now streams three AI agents live" : "Pitch Me: three AI agents, opening soon"}{" "}
          <span aria-hidden="true">→</span>
        </TransitionLink>
        <h1 id="launch-title" className={styles.title}>
          <Headline text={profile.tagline} />
        </h1>
        <p className={styles.lead}>{profile.summary}</p>
        <TransitionLink to="/pitch" className={styles.b1}>
          Let AI pitch me
        </TransitionLink>
        <TransitionLink to="/work" className={styles.b2}>
          See my work <span aria-hidden="true">▶</span>
        </TransitionLink>

        <div className={styles.stage}>
          <div className={styles.app} role="group" aria-label="Pitch Me, as an app window">
            <div className={styles.tb} aria-hidden="true">
              <i />
              <i />
              <i />
              <span>Pitch Me — {first}</span>
            </div>
            <ul className={styles.side} aria-label="Sections">
              {SIDE.map(([glyph, label, to]) => (
                <li key={label}>
                  <TransitionLink to={to} className={label === "Pitch Me" ? styles.on : undefined}>
                    <span aria-hidden="true">{glyph}</span> {label === "Ask" ? `Ask ${first}` : label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
            <div className={styles.main}>
              <p className={styles.appTitle}>
                {now ? `${now.role} — ${now.company}` : profile.role}
              </p>
              <p className={styles.sm}>
                today · 3 agents · {ping ? `${ping} ms` : live.api} to API
              </p>
              <div className={styles.panes}>
                <div className={styles.pane}>
                  <p className={styles.k}>
                    <span aria-hidden="true">✦</span> AI pipeline
                  </p>
                  <span className={styles.t10}>3 agents</span>
                  <ol className={styles.agents}>
                    {AGENTS.map(([icon, name, task]) => (
                      <li key={name}>
                        <span aria-hidden="true">{icon}</span>
                        <b>{name}</b>
                        <small>{task}</small>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className={styles.pane}>
                  <p className={styles.k}>API latency</p>
                  <span className={styles.t10}>live</span>
                  <p className={styles.big}>{ping ? `${ping} ms` : live.api}</p>
                  <Bars samples={live.samples} className={styles.bars} />
                </div>
              </div>
              <TransitionLink to="/pitch" className={styles.fab}>
                <span aria-hidden="true">✦</span> Run pitch
              </TransitionLink>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="launch-live">
        <h2 id="launch-live" className="visually-hidden">
          Live from this site
        </h2>
        <div className={styles.feat}>
          <div>
            <h3>Live API</h3>
            <p>Real health checks from your browser to my server.</p>
            <p className={styles.v}>
              {ping ?? live.api} {ping && <em>ms</em>}
            </p>
          </div>
          <div>
            <h3>Visitor context</h3>
            <p>Your city and weather, resolved server-side.</p>
            <p className={styles.v}>{live.city ?? "—"}</p>
          </div>
          <div>
            <h3>Working-hours overlap</h3>
            <p>Kathmandu is {live.clock ?? "—"} right now.</p>
            <p className={styles.v}>
              {live.overlap ?? "—"} <em>hours</em>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="launch-work">
        <h2 id="launch-work" className={styles.h2}>
          Selected <em>work</em>
        </h2>
        <p className={styles.sub}>Production backends and AI integrations.</p>
        <ul className={styles.list}>
          {projects.map((project) => (
            <li key={project.slug} className={styles.li}>
              <TransitionLink to={`/work/${project.slug}`} className={styles.liLink}>
                {project.name}
              </TransitionLink>
              <span className={styles.c}>{project.category}</span>
              <ul className={styles.tags} aria-label={`${project.name} stack`}>
                {project.stack.slice(0, 3).map((item) => (
                  <li key={item}>{item}</li>
                ))}
                {project.stack.length > 3 && <li>+{project.stack.length - 3}</li>}
              </ul>
              <span className={styles.ar} aria-hidden="true">
                →
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.two}>
        <section aria-labelledby="launch-stack">
          <h2 id="launch-stack">Stack</h2>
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
        </section>
        <section aria-labelledby="launch-career">
          <h2 id="launch-career">Experience</h2>
          <ol className={styles.career}>
            {career.map((entry) => (
              <li key={`${entry.role}-${entry.company}-${entry.period}`}>
                <span>{entry.period}</span>
                <div>
                  <b>{entry.role}</b>
                  <span>{entry.company}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className={styles.end} aria-labelledby="launch-end">
        <h2 id="launch-end" className={styles.h2}>
          Let's build something that <em>stays up.</em>
        </h2>
        <TransitionLink to="/contact" className={styles.b1}>
          Get in touch
        </TransitionLink>
        <TransitionLink to="/pitch" className={styles.b2}>
          Or let AI pitch me
        </TransitionLink>
      </section>
    </Container>
  );
}
