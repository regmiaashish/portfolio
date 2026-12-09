import type { Profile } from "../lib/cmsContracts.ts";

/** Bundled fallback for the profile; the live site edits it from /admin. */
export const profile: Profile = {
  name: "Aashish Regmi",
  role: "Backend-focused full-stack developer",
  location: "Kathmandu, Nepal",
  tagline: "I build backends that stay up and AI that ships.",
  summary:
    "Backend-focused full-stack developer at Fagoon AI. I design multi-tenant SaaS backends (PostgreSQL row-level security, payments, background workers) and wire AI into them: voice agents, RAG and tool-calling assistants, with Python, FastAPI and Next.js.",
  email: "regmiaashish660@gmail.com",
  phone: { display: "+977 9840046034", href: "tel:+9779840046034" },
  socials: [
    {
      kind: "github",
      label: "GitHub",
      href: "https://github.com/regmiaashish",
    },
    {
      kind: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/aashish-regmi-228868309",
    },
    {
      kind: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/regs.exe",
    },
  ],
  // Uploaded or linked from /admin; nothing bundled.
  resume_url: null,
};
