import "./editorial.css";

import type { ReactNode } from "react";

import { Container } from "../../../components/layout/Container";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useApiHealth } from "../../../hooks/useApiHealth";
import { useClock } from "../../../hooks/useClock";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { LiveBars, Tags } from "../shared/Bits";
import { pad2 } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import styles from "./Editorial.module.css";
import { useEditorialLive } from "./useEditorialLive";

export function EditorialShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const health = useApiHealth();
  const clock = useClock("Asia/Kathmandu");
  const ping = health.samples.at(-1);
  return (
    <div className={styles.page}>
      <header>
        <Container>
          <div className={styles.mast}>
            <div className={styles.kick}>
              <span>Vol. 02 · {profile.location.split(",")[0]} edition</span>
              <span>
                {clock ?? "--:--"} NPT · API{" "}
                {health.status === "offline" ? "offline" : health.status === "online" && ping ? `${ping}ms` : "–"}
              </span>
            </div>
            <TransitionLink to="/" className={styles.name}>
              {profile.name}
            </TransitionLink>
            <p className={`${styles.kick} ${styles.role}`}>{profile.role}</p>
            <SiteNav className={styles.nav} linkClassName={styles.navLink} />
          </div>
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

/** "I build backends that stay up and AI that ships." → ["I build … up", "and AI that ships."]. */
function splitHeadline(text: string): [string, string] {
  const at = text.lastIndexOf(" and ");
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [text, ""];
}

export function EditorialHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useEditorialLive();
  const pitchOn = isPitchEnabled();
  const [plain, italic] = splitHeadline(profile.tagline);
  const quote = skills[0]?.description ?? profile.tagline;

  return (
    <div className={styles.page}>
      <Container>
        <div className={styles.front}>
          <div>
            <h1 className={styles.headline}>
              {plain} {italic && <em>{italic}</em>}
            </h1>
            <p className={styles.drop}>{profile.summary}</p>
          </div>
          <aside className={styles.side} aria-label="Right now">
            <h2 className={styles.h5}>Right now in Kathmandu</h2>
            <p className={styles.clk}>{live.clock ?? "--:--"}</p>
            <p>
              {live.city ? (
                <>
                  Good to meet you, reader in <b>{live.city}</b>.
                </>
              ) : (
                "Good to meet you, reader."
              )}
              {live.weather && live.city && ` It's ${live.weather} there;`}
              {live.overlap
                ? `${live.weather && live.city ? " our" : " Our"} days overlap by ${live.overlap} hours.`
                : ""}
            </p>
            <h2 className={styles.h5}>The API, live</h2>
            <LiveBars samples={live.samples} className={styles.bars} />
            <p>
              {live.apiStatus === "offline"
                ? "The server is not answering right now."
                : live.ping
                  ? `${live.ping} ms to the server, measured as you read.`
                  : "Measuring the server as you read…"}
            </p>
          </aside>
        </div>

        <section aria-labelledby="ed-works">
          <h2 id="ed-works" className={styles.sec}>
            Selected works <small>— {projects.length} entries</small>
          </h2>
          <div className={styles.works}>
            {projects.map((project, i) => (
              <article key={project.slug} className={styles.wk}>
                <span className={styles.n} aria-hidden="true">
                  {pad2(i + 1)}
                </span>
                <div>
                  <h3>
                    <TransitionLink to={`/work/${project.slug}`} className={styles.stretch}>
                      {project.name}
                    </TransitionLink>
                  </h3>
                  <em>{project.category}</em>
                </div>
                <div>
                  <p>{project.summary}</p>
                  <Tags items={project.stack} label={`${project.name} stack`} className={styles.tags} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <p className={styles.quote}>“{quote}”</p>

        <section aria-labelledby="ed-spec">
          <h2 id="ed-spec" className={styles.sec}>
            Specialities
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

        <section aria-labelledby="ed-cv">
          <h2 id="ed-cv" className={styles.sec}>
            Curriculum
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

        <section className={styles.letter} aria-labelledby="ed-letter">
          <div>
            <h2 id="ed-letter">
              Letters to the editor: <em>let three agents write you a pitch.</em>
            </h2>
            <div className={styles.btns}>
              <TransitionLink to="/pitch" className={styles.btn}>
                {pitchOn ? "Commission a pitch" : "See Pitch Me"}
              </TransitionLink>
              <TransitionLink to="/contact" className={`${styles.btn} ${styles.btnO}`}>
                Write to me
              </TransitionLink>
            </div>
          </div>
          <ol className={styles.agents} aria-label="The three agents">
            <li>
              <b>researcher</b>
              <small>reads the web about the company</small>
            </li>
            <li>
              <b>matchmaker</b>
              <small>matches it to my real projects</small>
            </li>
            <li>
              <b>writer</b>
              <small>writes a three-sentence pitch</small>
            </li>
          </ol>
        </section>
      </Container>
    </div>
  );
}
