import "./zine.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { currentRole } from "../../../components/sections/careerUtils";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { CareerList, Tags } from "../shared/Bits";
import { pad2, splitName } from "../shared/names";
import { Portrait } from "../shared/Portrait";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { PrintedLiveContext, useMeasureLive, usePrintedLive } from "./live";
import { StepIcon, type StepName } from "./StepIcon";
import styles from "./Zine.module.css";

const STEPS: StepName[] = ["research", "match", "write"];

/** "Kathmandu, Nepal" → "Kathmandu". */
const cityOf = (location: string) => location.split(",")[0]?.trim() || location;

/** The newest 18 latency samples as bars, the newest in the accent (decorative). */
function Bars({ samples }: { samples: number[] }) {
  const sorted = [...samples].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1] || 1;
  const max = Math.max(20, Math.min(Math.max(...samples, 1), median * 3));
  const bars = Array.from(
    { length: 18 },
    (_, i) => samples[i - (18 - samples.length)],
  );
  return (
    <span className={styles.bars} aria-hidden="true">
      {bars.map((value, i) => (
        <i
          key={i}
          style={{
            height: value ? `${Math.min(100, 6 + (94 * value) / max)}%` : "4%",
          }}
        />
      ))}
    </span>
  );
}

/** A printed form line (label + rule). The ad is a picture of a form; the link below it does the work. */
function Blank({
  label,
  example,
  block,
}: {
  label: string;
  example: string;
  block?: boolean;
}) {
  return (
    <span className={block ? styles.blankBlock : styles.blank}>
      <span className={styles.blankLabel}>{label}</span>
      <span className={styles.blankLine}>{example}</span>
    </span>
  );
}

function Steps() {
  return (
    <>
      <ol className={styles.steps} aria-label="Three agents">
        {STEPS.map((step) => (
          <li key={step} className={styles.step}>
            <StepIcon name={step} />
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <span className={styles.prog} aria-hidden="true" />
    </>
  );
}

export function ZineShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useMeasureLive();
  return (
    <PrintedLiveContext value={live}>
      <header>
        <Container>
          <div className={styles.mast}>
            <span>
              Issue Nº 01 · {cityOf(profile.location)} · {live.clock ?? "--:--"}
            </span>
            <TransitionLink to="/" className={styles.mastName}>
              {profile.name} — a backend zine
            </TransitionLink>
            <SiteNav className={styles.nav} linkClassName={styles.navLink} />
            <span>API {live.api} · free</span>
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

export function ZineHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = usePrintedLive();
  const pitchOn = isPitchEnabled();
  const now = currentRole(career) ?? career[0];
  const before = career.filter((entry) => entry !== now);
  const first = splitName(profile.name)[0];
  const city = cityOf(profile.location);

  return (
    <Container className={styles.root}>
      <h1 className={styles.title}>
        <span className={styles.cut}>Backend</span>
        <br />
        developer,
        <br />
        {city}.
      </h1>

      <div className={styles.hero}>
        <div>
          <p className={styles.deck}>
            I write the Python behind AI products: phone agents that talk,
            WhatsApp agents that answer, and the Stripe billing behind them.
          </p>
          <div className={styles.cols}>
            <p>{profile.summary}</p>
            {now && (
              <p>
                Right now: {now.role.toLowerCase()} at {now.company}.
                {before.length > 0 &&
                  ` Before that, ${before.map((c) => `${c.role.toLowerCase()} at ${c.company}`).join(", and ")}.`}
              </p>
            )}
          </div>
          <div className={styles.btns}>
            <a
              href="#zine-stories"
              className={`${styles.btn} ${styles.btnInk}`}
            >
              Read the stories ↓
            </a>
            <TransitionLink to="/pitch" className={styles.btn}>
              {pitchOn ? "Get a pitch written" : "See Pitch Me"}
            </TransitionLink>
          </div>
        </div>
        <figure className={styles.photo}>
          <span className={styles.tape} aria-hidden="true" />
          <Portrait className={styles.portrait} />
          <figcaption>
            {first}, {city}
          </figcaption>
          <span className={styles.note} aria-hidden="true">
            that&apos;s me →
          </span>
        </figure>
      </div>

      <section aria-labelledby="zine-stories">
        <h2 id="zine-stories" className="visually-hidden">
          Projects
        </h2>
        <div className={styles.news}>
          {projects.map((project, i) => (
            <article
              key={project.slug}
              className={`${styles.art} ${i === 0 ? styles.lead : ""}`}
            >
              {i === 0 ? (
                <span className={styles.no} aria-hidden="true">
                  01
                </span>
              ) : (
                <span className={styles.n} aria-hidden="true">
                  {pad2(i + 1)}
                </span>
              )}
              <span className={styles.kick}>{project.category}</span>
              <h3>
                <TransitionLink
                  to={`/work/${project.slug}`}
                  className={styles.stretch}
                >
                  {project.name}
                </TransitionLink>
              </h3>
              <p>{project.summary}</p>
              <p className={styles.st}>Stack: {project.stack.join(", ")}</p>
            </article>
          ))}
        </div>
      </section>

      <div className={styles.pair}>
        <section className={styles.wx} aria-labelledby="zine-wx">
          <h2 id="zine-wx" className={styles.wxBar}>
            Live from {city}
          </h2>
          <dl>
            <div className={styles.row}>
              <dt>Local time</dt>
              <dd>{live.clock ?? "--:--"}</dd>
            </div>
            <div className={styles.row}>
              <dt>API latency</dt>
              <dd>{live.ms !== null ? `${live.ms} ms` : live.api}</dd>
            </div>
            <div className={styles.row}>
              <dt>Your city</dt>
              <dd>{live.city ?? "unknown"}</dd>
            </div>
            <div className={styles.row}>
              <dt>Your weather</dt>
              <dd>{live.weather ?? "—"}</dd>
            </div>
            <div className={styles.row}>
              <dt>Shared work hours</dt>
              <dd>{live.overlap ?? "—"}</dd>
            </div>
          </dl>
          <Bars samples={live.samples} />
        </section>

        <section className={styles.classified} aria-labelledby="zine-wanted">
          <h2 id="zine-wanted">Wanted:</h2>
          <p>
            A backend or AI role. Give three small agents your company and the
            role; they&apos;ll research it and write a three-sentence pitch.
          </p>
          <div aria-hidden="true">
            <Blank label="Company" example="Acme Robotics" />
            <Blank label="Role" example="Backend engineer" />
          </div>
          <Steps />
          <TransitionLink
            to="/pitch"
            className={`${styles.btn} ${styles.btnInk}`}
          >
            {pitchOn ? "Run the agents →" : "See Pitch Me →"}
          </TransitionLink>
        </section>
      </div>

      <section className={styles.three} aria-labelledby="zine-tools">
        <h2 id="zine-tools" className="visually-hidden">
          Toolbox
        </h2>
        {skills.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <p>{group.description}</p>
            <Tags
              items={group.skills}
              label={`${group.title} skills`}
              className={styles.tags}
            />
          </div>
        ))}
      </section>

      <section className={styles.prev} aria-labelledby="zine-prev">
        <h2 id="zine-prev">Previously</h2>
        <CareerList career={career} className={styles.career} />
      </section>

      <section className={styles.coupon} aria-labelledby="zine-write">
        <span className={styles.sc} aria-hidden="true">
          ✂
        </span>
        <div>
          <h2 id="zine-write">Write to me</h2>
          <p>
            <a href={`mailto:${profile.email}`} className={styles.plain}>
              {profile.email}
            </a>
          </p>
          <Socials className={styles.inlineSocials} withEmail={false} />
          <span className={styles.stamp} aria-hidden="true">
            {city} · UTC+5:45
          </span>
        </div>
        <div>
          <div aria-hidden="true">
            <Blank label="To" example={profile.email} block />
            <Blank label="From" example="you@company.com" block />
            <Blank label="Subject" example="Backend role at …" block />
            <Blank label="Message" example={`Hi ${first}, …`} block />
          </div>
          <TransitionLink
            to="/contact"
            className={`${styles.btn} ${styles.btnInk}`}
          >
            Send on the contact page →
          </TransitionLink>
        </div>
      </section>
    </Container>
  );
}
