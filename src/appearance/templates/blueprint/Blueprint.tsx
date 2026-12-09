import "./blueprint.css";

import type { ReactNode } from "react";
import { useLocation } from "react-router";

import { NAV_LINKS } from "../../../components/layout/navLinks";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { pad2 } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { BlueprintLiveContext, useBlueprintLive, useBlueprintLiveSource } from "./live";
import styles from "./Blueprint.module.css";

/** Sheet number: home is 01, then the main pages in nav order. */
function sheetOf(pathname: string): number {
  const index = NAV_LINKS.findIndex((link) => pathname === link.to || pathname.startsWith(`${link.to}/`));
  return index < 0 ? 1 : index + 2;
}

export function BlueprintShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useBlueprintLiveSource();
  const { pathname } = useLocation();
  const sheet = sheetOf(pathname);

  return (
    <BlueprintLiveContext.Provider value={live}>
      <div className={styles.paper}>
        <div className={styles.w}>
          <div className={styles.frame}>
            <header className={styles.head}>
              <div className={styles.tb}>
                <div>
                  <span>DRAWING</span>
                  <TransitionLink to="/" className={styles.tbHome}>
                    <b>{profile.name.toUpperCase()} — PORTFOLIO</b>
                  </TransitionLink>
                </div>
                <div>
                  <span>SHEET</span>
                  <b>
                    {pad2(sheet)} / {pad2(NAV_LINKS.length + 1)}
                  </b>
                </div>
                <div>
                  <span>LOCAL</span>
                  <b>{live.clock ?? "--:--"} NPT</b>
                </div>
                <div>
                  <span>API</span>
                  <b>
                    <span aria-hidden="true">● </span>
                    <span className="visually-hidden">{live.apiStatus}, </span>
                    {live.ping ?? "–"} ms
                  </b>
                </div>
              </div>
              <SiteNav className={styles.nav} linkClassName={styles.navLink} />
            </header>
            {children}
          </div>
          <footer className={styles.ft}>
            <span>
              © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
            </span>
            <Socials className={styles.ftLinks} />
          </footer>
        </div>
      </div>
    </BlueprintLiveContext.Provider>
  );
}

/** How this site runs, as an engineering drawing (the dashed links animate). */
function Diagram({ city, ping }: { city: string | null; ping: number | null }) {
  const rtt = ping === null ? "–" : String(ping);
  return (
    <svg className={styles.svg} viewBox="0 0 1100 260" role="img" aria-labelledby="bp-diagram-title">
      <title id="bp-diagram-title">
        {`How this site runs: your browser${city ? ` in ${city}` : ""}, through Cloudflare, to the FastAPI app (EC2, Docker), which talks to Postgres, Gemini and Tavily. Round trip ${rtt} ms.`}
      </title>
      <g className={styles.ln} aria-hidden="true">
        <rect x="20" y="100" width="150" height="60" />
        <rect x="260" y="100" width="150" height="60" />
        <rect x="500" y="90" width="170" height="80" className={styles.hl} />
        <rect x="780" y="20" width="150" height="56" />
        <rect x="780" y="102" width="150" height="56" />
        <rect x="780" y="184" width="150" height="56" />
        <path
          className={styles.dsh}
          d="M170 130H260M410 130H500M670 130C730 130 720 48 780 48M670 130H780M670 130C730 130 720 212 780 212"
        />
        <path d="M500 200V225M670 200V225M500 215H670" strokeWidth="1" />
      </g>
      <g aria-hidden="true">
        <text x="95" y="90" textAnchor="middle" fontSize="11">
          VISITOR
        </text>
        <text x="95" y="135" textAnchor="middle">
          {city ?? "you"}
        </text>
        <text x="335" y="135" textAnchor="middle">
          cloudflare
        </text>
        <text x="585" y="128" textAnchor="middle" className={styles.acc}>
          FastAPI
        </text>
        <text x="585" y="150" textAnchor="middle" fontSize="11">
          EC2 · docker
        </text>
        <text x="855" y="53" textAnchor="middle">
          postgres
        </text>
        <text x="855" y="135" textAnchor="middle">
          gemini
        </text>
        <text x="855" y="217" textAnchor="middle">
          tavily
        </text>
        <text x="585" y="245" textAnchor="middle" fontSize="11" className={styles.acc}>
          RTT {rtt} ms
        </text>
      </g>
    </svg>
  );
}

const AGENTS = [
  { icon: "🔎", name: "researcher" },
  { icon: "🧩", name: "matchmaker" },
  { icon: "✍️", name: "writer" },
];

export function BlueprintHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useBlueprintLive();
  const pitchOn = isPitchEnabled();

  return (
    <>
      <h1 className={styles.h1}>{profile.name}</h1>
      <p className={styles.role}>
        {"// "}
        {profile.role} — {profile.tagline}
      </p>
      <p className={styles.lead}>{profile.summary}</p>

      <Diagram city={live.city} ping={live.ping} />

      <section aria-labelledby="bp-specs">
        <h2 id="bp-specs" className={styles.h2}>
          A. Projects — spec sheets
        </h2>
        <div className={styles.specs}>
          {projects.map((project, i) => (
            <article key={project.slug} className={styles.spec}>
              <div className={styles.hd}>
                <span>SPEC-{pad2(i + 1)}</span>
                <span>REV A</span>
              </div>
              <h3>
                <TransitionLink to={`/work/${project.slug}`} className={styles.stretch}>
                  {project.name}
                </TransitionLink>
              </h3>
              <p>{project.summary}</p>
              <table>
                <tbody>
                  <tr>
                    <th scope="row">TYPE</th>
                    <td>{project.category}</td>
                  </tr>
                  <tr>
                    <th scope="row">STACK</th>
                    <td>{project.stack.join(", ")}</td>
                  </tr>
                </tbody>
              </table>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="bp-bom">
        <h2 id="bp-bom" className={styles.h2}>
          B. Bill of materials
        </h2>
        <div className={styles.scroll}>
          <table className={`${styles.bom} ${styles.stack}`}>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Assembly</th>
                <th scope="col">Purpose</th>
                <th scope="col">Parts</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((group, i) => (
                <tr key={group.title}>
                  <td>{i + 1}</td>
                  <td>{group.title}</td>
                  <td>{group.description}</td>
                  <td>{group.skills.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className={styles.two}>
        <section aria-labelledby="bp-rev">
          <h2 id="bp-rev" className={styles.h2}>
            C. Revision history
          </h2>
          <table className={styles.bom}>
            <thead>
              <tr>
                <th scope="col">Rev</th>
                <th scope="col">Role</th>
                <th scope="col">Org</th>
              </tr>
            </thead>
            <tbody>
              {career.map((entry) => (
                <tr key={`${entry.role}-${entry.company}-${entry.period}`}>
                  <td>{entry.period}</td>
                  <td>{entry.role}</td>
                  <td>{entry.company}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section aria-labelledby="bp-pitch">
          <h2 id="bp-pitch" className={styles.h2}>
            D. Pitch subsystem
          </h2>
          <div className={styles.box}>
            <ul className={styles.agents} aria-label="Three AI agents">
              {AGENTS.map((agent) => (
                <li key={agent.name} className={styles.ag}>
                  <span className={styles.ico} aria-hidden="true">
                    {agent.icon}
                  </span>
                  <b>{agent.name}</b>
                </li>
              ))}
            </ul>
            <div className={styles.actions}>
              <TransitionLink to="/pitch" className={styles.btn}>
                {pitchOn ? "RUN TEST" : "SEE PITCH ME"} <span aria-hidden="true">▶</span>
              </TransitionLink>
              <TransitionLink to="/contact" className={`${styles.btn} ${styles.btnO}`}>
                CONTACT
              </TransitionLink>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
