import { useContext } from "react";

import { TemplateContext } from "./templateModule";

/** True when the template in use speaks like a terminal (Console, and outside any template,
 * e.g. a component rendered on its own in a test). */
export function useTerminalVoice(): boolean {
  const template = useContext(TemplateContext);
  return template ? template.terminal === true : true;
}

/** Plain-language names for the Console's panel labels. */
const PLAIN_TITLES: Record<string, string> = {
  "agents.pipeline": "Agent pipeline",
  "pitch.request": "Try it",
  "agents.log": "What the agents are doing",
  "pitch.output": "Your pitch",
  "how-it-works": "Under the hood",
  "how-i-work": "Approach",
  "message.compose": "Message",
  channels: "Direct",
  "hours.overlap": "Time zones",
  "case-study.md": "Case study",
  "## result": "Result",
  "project.meta": "Project details",
  "query.result": "Projects",
  "resume.pdf": "Résumé",
  whoami: "Profile",
  next: "Next",
};

/** A Console label in the voice of the current template. */
export function plainTitle(title: string): string {
  return PLAIN_TITLES[title] ?? title;
}
