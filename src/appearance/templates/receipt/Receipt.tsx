import "./receipt.css";

import type { CSSProperties, ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { Tags } from "../shared/Bits";
import { pad2, splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import {
  PrintedLiveContext,
  useMeasureLive,
  usePrintedLive,
} from "../zine/live";
import { StepIcon, type StepName } from "../zine/StepIcon";
import styles from "./Receipt.module.css";

const STEPS: StepName[] = ["research", "match", "write"];
const TILT = [-2, 1.5, -1];

/** "Kathmandu, Nepal" → "Kathmandu". */
const cityOf = (location: string) => location.split(",")[0]?.trim() || location;

/** A barcode drawn as a striped gradient, seeded by the text so it never changes (decorative). */
function barcode(seed: string, dir = "90deg"): CSSProperties {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let p = 0;
  let i = 0;
  const parts: string[] = [];
  while (p < 100) {
    h = (h * 1103515245 + 12345) >>> 0;
    const w = (1 + ((h >>> 16) % 4)) * 0.9;
    parts.push(
      `${i % 2 ? "transparent" : "currentColor"} ${p.toFixed(1)}% ${Math.min(100, p + w).toFixed(1)}%`,
    );
    p += w;
    i++;
  }
  return { background: `linear-gradient(${dir},${parts.join(",")})` };
}

export function ReceiptShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useMeasureLive();
  return (
    <PrintedLiveContext value={live}>
      <header>
        <Container>
          <div className={styles.header}>
            <TransitionLink to="/" className={styles.home}>
              {profile.name}
            </TransitionLink>
            <span>{profile.role}</span>
            <span>
              API {live.ms !== null ? `${live.ms}ms` : live.api} ·{" "}
              {live.clock ?? "--:--"} NPT
            </span>
            <SiteNav className={styles.nav} linkClassName={styles.navLink} />
          </div>
        </Container>
      </header>
      {children}
      <footer>
        <Container>
          <div className={styles.ft}>
            <span>
              © {new Date().getFullYear()} {profile.name} ·{" "}
              {cityOf(profile.location)} · UTC+5:45
            </span>
            <Socials className={styles.ftLinks} withEmail={false} />
          </div>
        </Container>
      </footer>
    </PrintedLiveContext>
  );
}

export function ReceiptHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = usePrintedLive();
  const pitchOn = isPitchEnabled();
  const techCount = new Set(projects.flatMap((p) => p.stack)).size;
  const first = splitName(profile.name)[0];

  return (
    <Container className={styles.root}>
      <section className={styles.hero}>
        <div>
          <p className={styles.k}>Est. {profile.location} · UTC+5:45</p>
          <h1 className={styles.title}>
            Backends
            <br />
            that <mark className={styles.mark}>stay up.</mark>
            <br />
            AI that ships.
          </h1>
          <p className={styles.lead}>{profile.summary}</p>
        </div>

        <section className={styles.receipt} aria-labelledby="receipt-stack">
          <h2 id="receipt-stack" className="visually-hidden">
            Stack, itemised
          </h2>
          <p className={styles.c}>
            <b>{profile.name.toUpperCase()}</b>
            <br />
            {profile.role.toUpperCase()}
            <br />
            {profile.location.toUpperCase()}
          </p>
          <hr />
          {skills.map((group) => (
            <div key={group.title}>
              <p className={styles.line}>
                <b>{group.title.toUpperCase()}</b>
                <span>x{group.skills.length}</span>
              </p>
              <ul className={styles.subs} aria-label={`${group.title} skills`}>
                {group.skills.map((skill) => (
                  <li key={skill} className={styles.sub}>
                    <span>{skill}</span>
                    <span aria-hidden="true">OK</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <hr />
          <p className={styles.line}>
            <b>TOTAL</b>
            <b>{techCount} TECH</b>
          </p>
          <p className={styles.line}>
            <span>PROJECTS</span>
            <span>{pad2(projects.length)}</span>
          </p>
          <p className={styles.line}>
            <span>API LATENCY</span>
            <span>
              {live.ms !== null ? `${live.ms} MS` : live.api.toUpperCase()}
            </span>
          </p>
          <hr />
          <span
            className={styles.barcode}
            style={barcode(profile.name)}
            aria-hidden="true"
          />
          <p className={styles.c}>
            THANK YOU{live.city ? `, ${live.city}` : ""}
            <br />
            {new Date().toISOString().slice(0, 10)}
          </p>
        </section>
      </section>

      <section className={styles.board} aria-label="Live numbers">
        <div>
          <p className={styles.k}>API latency</p>
          <p className={styles.led}>
            {live.ms !== null ? (
              <>
                {live.ms}
                <small>MS</small>
              </>
            ) : (
              live.api
            )}
          </p>
        </div>
        <div>
          <p className={styles.k}>{cityOf(profile.location)} time</p>
          <p className={styles.led}>{live.clock ?? "--:--"}</p>
        </div>
        <div>
          <p className={styles.k}>
            {live.city ? `Overlap with ${live.city}` : "Shared work hours"}
          </p>
          <p className={styles.led}>
            {live.overlap ?? "--"}
            <small>H</small>
          </p>
        </div>
      </section>

      <section aria-labelledby="receipt-work">
        <h2 id="receipt-work" className={styles.h2}>
          Case files
        </h2>
        <div className={styles.tickets}>
          {projects.map((project, i) => (
            <article key={project.slug} className={styles.tk}>
              <div className={styles.main}>
                <p className={styles.k}>{project.category}</p>
                <h3>
                  <TransitionLink
                    to={`/work/${project.slug}`}
                    className={styles.stretch}
                  >
                    {project.name}
                  </TransitionLink>
                </h3>
                <p>{project.summary}</p>
                <Tags
                  items={project.stack}
                  max={4}
                  label={`${project.name} stack`}
                  className={styles.tags}
                />
              </div>
              <div className={styles.stub} aria-hidden="true">
                <span className={styles.vt}>CASE Nº {pad2(i + 1)}</span>
                <span
                  className={styles.vbar}
                  style={barcode(project.slug, "0deg")}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className={styles.two}>
        <section className={styles.slip} aria-labelledby="receipt-order">
          <h2 id="receipt-order" className={styles.h2}>
            Order a pitch
          </h2>
          <div aria-hidden="true">
            <span className={styles.blank}>
              <span className={styles.blankLabel}>Company</span>
              <span className={styles.blankLine}>Acme Robotics</span>
            </span>
            <span className={styles.blank}>
              <span className={styles.blankLabel}>Role</span>
              <span className={styles.blankLine}>Backend engineer</span>
            </span>
          </div>
          <ol className={styles.steps} aria-label="Three agents">
            {STEPS.map((step) => (
              <li key={step} className={styles.step}>
                <StepIcon name={step} />
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <span className={styles.prog} aria-hidden="true" />
          <TransitionLink to="/pitch" className={styles.btn}>
            {pitchOn ? "Print my pitch →" : "See Pitch Me →"}
          </TransitionLink>
        </section>

        <section aria-labelledby="receipt-record">
          <h2 id="receipt-record" className={styles.h2}>
            On record
          </h2>
          <ol className={styles.stamps}>
            {career.map((entry, i) => (
              <li
                key={`${entry.role}-${entry.company}-${entry.period}`}
                className={styles.stampc}
                style={{ transform: `rotate(${TILT[i % 3]}deg)` }}
              >
                <span className={styles.p}>{entry.period}</span>
                <b>{entry.role}</b>
                <span>{entry.company}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className={styles.contact} aria-labelledby="receipt-contact">
        <h2 id="receipt-contact" className={styles.k}>
          Contact
        </h2>
        <a href={`mailto:${profile.email}`} className={styles.mail}>
          <mark className={styles.mark}>{profile.email}</mark>
        </a>
        <Socials className={styles.inlineSocials} withEmail={false} />
        <TransitionLink to="/contact" className={styles.btn}>
          Write to {first} on the contact page →
        </TransitionLink>
      </section>
    </Container>
  );
}
