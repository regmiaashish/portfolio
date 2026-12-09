import "./terminal.css";

import { type FormEvent, type ReactNode, useId, useState } from "react";
import { useNavigate } from "react-router";

import { NAV_LINKS } from "../../../components/layout/navLinks";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { LiveBars } from "../shared/Bits";
import { splitName } from "../shared/names";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { TerminalLiveContext, useTerminalLive, useTerminalLiveSource } from "./live";
import styles from "./Terminal.module.css";

const user = (name: string) => splitName(name)[0].toLowerCase();

/* --- shell: the window, its title bar and the explorer -------------------------------------- */

export function TerminalShell({ children }: { children: ReactNode }) {
  const { profile, projects } = useContent().content;
  const live = useTerminalLiveSource();
  const me = user(profile.name);
  const ms = live.ping === null ? "–" : String(live.ping);

  return (
    <TerminalLiveContext.Provider value={live}>
      <div className={styles.crt}>
        <div className={styles.win}>
          <header className={styles.bar}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <TransitionLink to="/" className={styles.title}>
              {me}@kathmandu: ~ — zsh
            </TransitionLink>
            <SiteNav className={styles.nav} linkClassName={styles.navLink} />
            <span className={styles.barApi}>
              api <span aria-hidden="true">●</span>
              <span className="visually-hidden">{live.apiStatus}</span> {ms}ms
            </span>
          </header>
          <div className={styles.body}>
            <aside className={styles.tree} aria-label="Explorer">
              <p className={styles.treeH} aria-hidden="true">
                EXPLORER
              </p>
              <ul>
                <li>
                  <TransitionLink to="/">
                    <span aria-hidden="true">▾ </span>~/
                  </TransitionLink>
                </li>
                <li className={styles.in1}>
                  <TransitionLink to="/about">whoami.md</TransitionLink>
                </li>
                <li className={styles.in1}>
                  <TransitionLink to="/work">
                    <span aria-hidden="true">▾ </span>projects/
                  </TransitionLink>
                </li>
                {projects.map((project) => (
                  <li key={project.slug} className={styles.in2}>
                    <TransitionLink to={`/work/${project.slug}`} title={project.name}>
                      {project.slug}/
                    </TransitionLink>
                  </li>
                ))}
                <li className={styles.in1}>
                  <TransitionLink to="/pitch" className={styles.acc}>
                    pitch-me.sh <span aria-hidden="true">▶</span>
                  </TransitionLink>
                </li>
                <li className={styles.in1}>
                  <TransitionLink to="/resume">resume.pdf</TransitionLink>
                </li>
                <li className={styles.in1}>
                  <TransitionLink to="/contact">contact.txt</TransitionLink>
                </li>
              </ul>
              <p className={`${styles.treeH} ${styles.treeH2}`} aria-hidden="true">
                STATUS
              </p>
              <ul className={styles.status} aria-label="Status">
                <li>
                  <span aria-hidden="true">● </span>api {live.apiStatus === "checking" ? "…" : live.apiStatus} · {ms}ms
                </li>
                <li aria-hidden="true">
                  <LiveBars samples={live.samples} className={styles.bars} />
                </li>
                <li>{live.clock ?? "--:--"} NPT</li>
                <li>you: {live.city ?? "unknown"}</li>
              </ul>
            </aside>
            <div className={styles.scr}>{children}</div>
          </div>
        </div>
        <footer className={styles.ft}>
          <span>
            © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
          </span>
          <Socials className={styles.ftLinks} />
        </footer>
      </div>
    </TerminalLiveContext.Provider>
  );
}

/* --- home: a shell session --------------------------------------------------------------- */

/** A command line, as the heading of the output under it. */
function Cmd({ children, prompt = "$", id }: { children: ReactNode; prompt?: ReactNode; id?: string }) {
  return (
    <h2 className={styles.p} id={id}>
      <span className={styles.u} aria-hidden="true">
        {prompt}
      </span>{" "}
      <b>{children}</b>
    </h2>
  );
}

const AGENTS = [
  { icon: "🔎", name: "researcher" },
  { icon: "🧩", name: "matchmaker" },
  { icon: "✍️", name: "writer" },
];

const PAGES: Record<string, string> = Object.fromEntries([
  ["~", "/"],
  ["home", "/"],
  ...NAV_LINKS.map((link) => [link.to.slice(1), link.to]),
  ["resume", "/resume"],
]);

/** A small prompt that understands a few commands and navigates with the router. */
function Prompt({ me }: { me: string }) {
  const { projects } = useContent().content;
  const navigate = useNavigate();
  const inputId = useId();
  const [value, setValue] = useState("");
  const [lines, setLines] = useState<{ cmd: string; out: string }[]>([]);

  const findProject = (arg: string) => {
    const q = arg.replace(/^(~\/)?(projects|work)\//, "").replace(/\/$/, "").toLowerCase();
    return projects.find((p) => p.slug.toLowerCase() === q || p.name.toLowerCase() === q);
  };

  const run = (raw: string): string => {
    const [cmd = "", ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ");
    switch (cmd.toLowerCase()) {
      case "":
        return "";
      case "help":
        return "commands: ls · open <project> · cd work|pitch|about|resume|contact|~ · whoami · clear";
      case "ls":
        return projects.map((p) => `${p.slug}/`).join("  ");
      case "whoami":
        return `${me}. Try: cd about`;
      case "./pitch-me.sh":
        void navigate("/pitch");
        return "opening /pitch…";
      case "open":
      case "cat":
      case "cd": {
        const target = arg.replace(/^~\//, "").replace(/\/$/, "").toLowerCase() || "~";
        if (cmd !== "open" && PAGES[target]) {
          void navigate(PAGES[target]);
          return `opening ${PAGES[target]}…`;
        }
        const project = findProject(arg);
        if (project) {
          void navigate(`/work/${project.slug}`);
          return `opening /work/${project.slug}…`;
        }
        return `${cmd}: no such file or directory: ${arg}. Try ls.`;
      }
      default:
        return `zsh: command not found: ${cmd}. Try help.`;
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (value.trim().toLowerCase() === "clear") {
      setLines([]);
    } else {
      const out = run(value);
      setLines((prev) => [...prev.slice(-5), { cmd: value, out }]);
    }
    setValue("");
  };

  return (
    <div className={styles.promptWrap}>
      <div aria-live="polite" className={styles.history}>
        {lines.map((line, i) => (
          <div key={i}>
            <p className={styles.p}>
              <span className={styles.u} aria-hidden="true">
                $
              </span>{" "}
              <b>{line.cmd}</b>
            </p>
            {line.out && <p className={styles.o}>{line.out}</p>}
          </div>
        ))}
      </div>
      <form className={`${styles.p} ${styles.prompt}`} onSubmit={onSubmit}>
        <label htmlFor={inputId} className={styles.u}>
          <span aria-hidden="true">$</span>
          <span className="visually-hidden">Type a command (try help, ls, open {projects[0]?.slug ?? "a project"}, cd pitch)</span>
        </label>
        <input
          id={inputId}
          className={styles.input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        {!value && (
          <span className={styles.cur} aria-hidden="true">
            █
          </span>
        )}
      </form>
    </div>
  );
}

export function TerminalHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useTerminalLive();
  const pitchOn = isPitchEnabled();
  const me = user(profile.name);
  const status = live.apiStatus === "checking" ? "…" : live.apiStatus;

  return (
    <div className={styles.session}>
      <section aria-labelledby="t-whoami">
        <Cmd
          id="t-whoami"
          prompt={
            <>
              <span className={styles.uName}>{me}@ktm</span>
              <span className={styles.dimPrompt}>:~$</span>
            </>
          }
        >
          whoami
        </Cmd>
        <h1 className={styles.h1}>{profile.name}</h1>
        <p className={styles.o}>
          {profile.role} — <span className={styles.hl}>{profile.tagline}</span>
        </p>
        <p className={`${styles.o} ${styles.dim}`}>{profile.summary}</p>
      </section>

      <section aria-labelledby="t-health">
        <Cmd id="t-health">curl -s api/health/ready</Cmd>
        <p className={styles.o}>
          {"{ "}&quot;status&quot;: &quot;{status}&quot;, &quot;latency_ms&quot;: {live.ping ?? "null"}
          {" }"}
        </p>
      </section>

      <section aria-labelledby="t-geo">
        <Cmd id="t-geo">geo --you</Cmd>
        <p className={styles.o}>
          {live.city ?? "unknown"}
          {live.weather && ` (${live.weather})`} · overlap {live.overlap ?? "–"}h · ktm {live.clock ?? "--:--"}
        </p>
      </section>

      <section aria-labelledby="t-ls">
        <Cmd id="t-ls">ls -l ~/projects</Cmd>
        <table className={styles.ls}>
          <caption className="visually-hidden">Projects</caption>
          <tbody>
            {projects.map((project) => (
              <tr key={project.slug}>
                <td className={`${styles.dim} ${styles.perm}`} aria-hidden="true">
                  drwxr-xr-x
                </td>
                <td className={styles.slug}>
                  <TransitionLink to={`/work/${project.slug}`} className={styles.rowLink}>
                    {project.slug}/<span className="visually-hidden"> ({project.name})</span>
                  </TransitionLink>
                </td>
                <td className={styles.dim}>{project.category}</td>
                <td className={`${styles.dim} ${styles.stack}`}>{project.stack.slice(0, 3).join(",\u200b")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="t-career">
        <Cmd id="t-career">cat career.log</Cmd>
        {career.map((entry) => (
          <p key={`${entry.role}-${entry.company}-${entry.period}`} className={styles.o}>
            <span className={styles.dim}>[{entry.period}]</span> {entry.role} @ {entry.company}
          </p>
        ))}
      </section>

      <section aria-labelledby="t-stack">
        <Cmd id="t-stack">cat stack.yml</Cmd>
        {skills.map((group) => (
          <p key={group.title} className={styles.o}>
            <span className={styles.dim}>{group.title.toLowerCase().replace(/ /g, "_")}:</span> [{group.skills.join(", ")}]
          </p>
        ))}
      </section>

      <section aria-labelledby="t-pitch">
        <Cmd id="t-pitch">./pitch-me.sh --agents 3</Cmd>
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
        <TransitionLink to="/pitch" className={styles.run}>
          [ {pitchOn ? "run pipeline" : "see pitch me"} ]
        </TransitionLink>
      </section>

      <section aria-labelledby="t-contact">
        <Cmd id="t-contact">contact</Cmd>
        <p className={styles.o}>
          mail <span aria-hidden="true">→</span> <TransitionLink to="/contact">{profile.email}</TransitionLink>
          {profile.socials.map((social) => (
            <span key={social.href}>
              {" "}
              <span aria-hidden="true">·</span>{" "}
              <a href={social.href} target="_blank" rel="noopener noreferrer">
                {social.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </span>
          ))}
        </p>
      </section>

      <Prompt me={me} />
    </div>
  );
}
