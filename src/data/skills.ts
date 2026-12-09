import type { SkillGroup } from "../lib/cmsContracts";

/** Bundled fallback for the skill groups; edited from /admin. */
export const skillGroups: SkillGroup[] = [
  {
    id: "snapshot-skills-backend",
    title: "Backend",
    description:
      "APIs and data layers that are typed, tested and boring to operate.",
    skills: [
      "Python",
      "FastAPI",
      "Django",
      "Pydantic",
      "SQLAlchemy",
      "asyncpg",
      "Alembic",
      "PostgreSQL",
      "Row-level security",
      "pgvector",
      "MongoDB",
      "Redis",
      "Celery",
      "ARQ",
      "Socket.IO",
      "SQL",
    ],
  },
  {
    id: "snapshot-skills-ai",
    title: "AI integration",
    description:
      "LLMs and voice wired into real products, with cost and abuse controls.",
    skills: [
      "OpenAI",
      "Gemini",
      "Claude",
      "Ollama",
      "LangChain",
      "RAG",
      "Tool calling",
      "ElevenLabs",
      "Twilio",
      "WhatsApp Cloud API",
    ],
  },
  {
    id: "snapshot-skills-frontend",
    title: "Frontend",
    description: "Enough of the front end to ship the whole feature.",
    skills: ["TypeScript", "React", "Next.js", "Tailwind"],
  },
  {
    id: "snapshot-skills-infrastructure",
    title: "Infrastructure",
    description:
      "Shipping and running it: containers, cloud, payments and auth.",
    skills: [
      "Docker",
      "nginx",
      "GitHub Actions",
      "GCP",
      "Cloud Run",
      "Google Cloud Storage",
      "IBM Cloud Object Storage",
      "NeonDB",
      "Stripe",
      "eSewa",
      "Khalti",
      "Fonepay",
      "JWT",
      "Argon2",
    ],
  },
];
