import "./system.css";

import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { TransitionLink } from "../../../components/motion/TransitionLink";
import { currentRole } from "../../../components/sections/careerUtils";
import { useContent } from "../../../hooks/useContent";
import { isPitchEnabled } from "../../../lib/features";
import { DeskBars } from "../shared/DeskBars";
import { DeskWindow } from "../shared/DeskWindow";
import { Hours } from "../shared/Hours";
import { splitName } from "../shared/names";
import { PixelIcon, type PixelIconName } from "../shared/PixelIcon";
import { Portrait } from "../shared/Portrait";
import { SiteNav } from "../shared/SiteNav";
import { Socials } from "../shared/Socials";
import { useDeskStats } from "../shared/useDeskStats";
import { useWindows, type WinState } from "../shared/useWindows";
import styles from "./System.module.css";

type WinId = "info" | "work" | "mon" | "term" | "readme" | "trash";

const INITIAL: Record<WinId, WinState> = {
  info: { open: true, z: 4, pos: null },
  work: { open: true, z: 3, pos: null },
  mon: { open: true, z: 2, pos: null },
  term: { open: true, z: 1, pos: null },
  readme: { open: false, z: 0, pos: null },
  trash: { open: false, z: 0, pos: null },
};

const WIN_CLASSES = {
  win: styles.win,
  focus: styles.focus,
  titleBar: styles.titleBar,
  title: styles.title,
  close: styles.close,
  body: styles.body,
};

/* --- the shell: a 1-bit menu bar, the page, a plain footer ---------------------------------- */

export function SystemShell({ children }: { children: ReactNode }) {
  const { profile } = useContent().content;
  const live = useDeskStats();
  return (
    <>
      <header className={styles.menu}>
        <TransitionLink to="/" className={styles.brand} aria-label={`${profile.name}, home`}>
          <PixelIcon name="logo" scale={2} />
          <b>{splitName(profile.name)[0]}</b>
        </TransitionLink>
        <SiteNav className={styles.menuNav} linkClassName={styles.menuItem} />
        <p className={styles.menuRight}>
          <span>
            <span className="visually-hidden">API latency: </span>api {live.ms !== null ? `${live.ms}ms` : live.api}
          </span>
          <span>
            <span className="visually-hidden">Time in Kathmandu: </span>
            {live.clock ?? "--:--"} NPT
          </span>
        </p>
      </header>
      {children}
      <footer className={styles.foot}>
        <span>
          © {new Date().getFullYear()} {profile.name} · Kathmandu · UTC+5:45
        </span>
        <Socials className={styles.footLinks} />
      </footer>
    </>
  );
}

/* --- the terminal ------------------------------------------------------------------------ */

interface Line {
  id: number;
  text: string;
  kind?: "cmd" | "em";
}

/** A tiny shell: a few commands that print real content or go to a real page. */
function Terminal({ first }: { first: string }) {
  const { profile, projects, career, skills } = useContent().content;
  const live = useDeskStats();
  const navigate = useNavigate();
  const nextId = useRef(2);
  const [lines, setLines] = useState<Line[]>([
    { id: 0, text: `${first} System · type "help"`, kind: "em" },
    { id: 1, text: "" },
  ]);
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const now = currentRole(career) ?? career[0];

  const run = (raw: string): string[] | null => {
    const [command = "", ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ").toLowerCase();
    switch (command.toLowerCase()) {
      case "":
        return [];
      case "help":
        return ["commands: whoami  ls  open <project>  stack  career  ping  where  pitch  mail  clear"];
      case "whoami":
        return [`${profile.name} — ${profile.role}`, `${profile.location}${now ? ` · ${now.role}, ${now.company}` : ""}`];
      case "ls":
        return projects.map((p) => `${p.slug.padEnd(28)} ${p.category}`);
      case "open": {
        const project = projects.find((p) => arg && p.slug.startsWith(arg));
        if (!project) return [`open: no project "${arg}". try ls`];
        void navigate(`/work/${project.slug}`);
        return [`opening ${project.slug}…`];
      }
      case "stack":
        return skills.map((s) => `${s.title.toLowerCase()}: ${s.skills.join(", ")}`);
      case "career":
        return career.map((c) => `[${c.period}] ${c.role} @ ${c.company}`);
      case "ping":
        return [live.ms !== null ? `GET /health → ${live.ms} ms` : `api: ${live.api}`];
      case "where":
        return [
          [
            live.city ? `you: ${live.city}${live.weather ? ` (${live.weather})` : ""}` : null,
            `kathmandu ${live.clock ?? "--:--"}`,
            live.overlap ? `overlap ${live.overlap}h` : null,
          ]
            .filter(Boolean)
            .join(" · "),
        ];
      case "pitch":
        void navigate("/pitch");
        return ["opening Pitch Me…"];
      case "mail":
        void navigate("/contact");
        return [`compose → ${profile.email}`];
      case "clear":
        return null;
      default:
        return [`command not found: ${command}. try help`];
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const out = run(value);
    const add = (text: string, kind?: Line["kind"]) => ({ id: nextId.current++, text, kind });
    setLines((all) => (out === null ? [] : [...all, add(`~ % ${value}`, "cmd"), ...out.map((t) => add(t))]));
    setValue("");
  };

  return (
    <div className={styles.console}>
      <div role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((line) => (
          <div key={line.id} className={line.kind ? styles[line.kind] : undefined}>
            {line.text}
          </div>
        ))}
      </div>
      <form className={styles.prompt} onSubmit={onSubmit}>
        <span aria-hidden="true">~ %</span>
        <input
          ref={input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Type a command (try help)"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </form>
    </div>
  );
}

/* --- the desk ------------------------------------------------------------------------------ */

export function SystemHome() {
  const { profile, projects, career, skills } = useContent().content;
  const live = useDeskStats();
  const pitchOn = isPitchEnabled();
  const { raise, bind } = useWindows(INITIAL);
  const [first] = splitName(profile.name);
  const now = currentRole(career) ?? career[0];
  const techCount = new Set(projects.flatMap((p) => p.stack)).size;
  const win = (id: WinId) => ({ id, classes: WIN_CLASSES, className: styles[id], closeFirst: true, ...bind(id) });

  const readme = [
    `# ${profile.name}`,
    "",
    `${profile.role}, ${profile.location}.`,
    "",
    profile.summary,
    "",
    ...skills.flatMap((s) => [`## ${s.title}`, s.description, s.skills.join(" · "), ""]),
    "## Experience",
    ...career.map((c) => `${c.period.padEnd(5)} ${c.role} — ${c.company}`),
    "",
    'Type "help" in the Terminal.',
  ];

  const icons: [string, PixelIconName, WinId | string][] = [
    ["Hard Disk", "disk", "info"],
    ["Projects", "folder", "work"],
    ["README.txt", "doc", "readme"],
    ["Terminal", "term", "term"],
    ["Activity", "chart", "mon"],
    ["Pitch Me", "bot", "/pitch"],
    ["Contact", "mail", "/contact"],
    ["Trash", "trash", "trash"],
  ];

  return (
    <div className={styles.desk}>
      <h1 className="visually-hidden">{profile.name}</h1>

      <nav className={styles.icons} aria-label="Desktop">
        {icons.map(([label, icon, target]) =>
          target.startsWith("/") ? (
            <TransitionLink key={label} to={target} className={styles.icon}>
              <PixelIcon name={icon} scale={2.5} />
              <span className={styles.iconLabel}>{label}</span>
            </TransitionLink>
          ) : (
            <button key={label} type="button" className={styles.icon} onClick={() => raise(target as WinId)}>
              <PixelIcon name={icon} scale={2.5} />
              <span className={styles.iconLabel}>{label}</span>
            </button>
          ),
        )}
      </nav>

      <DeskWindow title="About This Developer" {...win("info")}>
        <div className={styles.about}>
          <Portrait className={styles.portrait} width={110} height={134} />
          <dl className={styles.facts}>
            <dt>Name</dt>
            <dd>{profile.name}</dd>
            <dt>Kind</dt>
            <dd>{profile.role}</dd>
            <dt>Where</dt>
            <dd>
              {profile.location}
              <br />
              UTC+5:45 · {live.clock ?? "--:--"}
            </dd>
            {now && (
              <>
                <dt>Now</dt>
                <dd>
                  {now.role}, {now.company}
                </dd>
              </>
            )}
            <dt>Mail</dt>
            <dd>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </dd>
            <dt>Links</dt>
            <dd className={styles.links}>
              {profile.socials.map((social) => (
                <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer">
                  {social.label}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              ))}
            </dd>
          </dl>
        </div>
        <p className={styles.sum}>{profile.summary}</p>
        <div className={styles.btns}>
          <button type="button" className={`${styles.btn} ${styles.pri}`} onClick={() => raise("work")}>
            Open Projects
          </button>
          <TransitionLink to="/pitch" className={styles.btn}>
            {pitchOn ? "Pitch Me…" : "See Pitch Me…"}
          </TransitionLink>
        </div>
      </DeskWindow>

      <DeskWindow title="Projects" {...win("work")}>
        <div className={styles.lhead}>
          <span>{projects.length} items</span>
          <span>{techCount} technologies</span>
        </div>
        <table className={styles.ls}>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Kind</th>
              <th scope="col">Stack</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.slug}>
                <td>
                  <TransitionLink to={`/work/${p.slug}`} className={styles.rowLink}>
                    <PixelIcon name="folder" scale={1.25} />
                    {p.name}
                  </TransitionLink>
                </td>
                <td>{p.category}</td>
                <td>
                  {p.stack.slice(0, 3).join(", ")}
                  {p.stack.length > 3 ? " …" : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DeskWindow>

      <DeskWindow title="Activity" {...win("mon")}>
        <div className={styles.activity}>
          <p className={styles.row}>
            <span>GET /health</span>
            <b>{live.ms !== null ? `${live.ms} ms` : live.api}</b>
          </p>
          <DeskBars samples={live.samples} className={styles.bars} />
          <p className={styles.row}>
            <span>status</span>
            <b>{live.apiStatus}</b>
          </p>
          <p className={styles.row}>
            <span>you</span>
            <b>{live.city ?? "—"}</b>
          </p>
          <p className={styles.row}>
            <span>overlap</span>
            <b>{live.overlap ? `${live.overlap} h` : "—"}</b>
          </p>
          <Hours city={live.city} offset={live.offset} className={styles.hrs} />
        </div>
      </DeskWindow>

      <DeskWindow title="Terminal" {...win("term")}>
        <Terminal first={first} />
      </DeskWindow>

      <DeskWindow title="README.txt" {...win("readme")}>
        <div className={styles.ed}>
          {readme.map((line, i) => (
            <div key={i}>
              <span className={styles.ln} aria-hidden="true">
                {i + 1}
              </span>
              {line || " "}
            </div>
          ))}
        </div>
      </DeskWindow>

      <DeskWindow title="Trash" {...win("trash")}>
        <p>The Trash is empty.</p>
      </DeskWindow>
    </div>
  );
}
