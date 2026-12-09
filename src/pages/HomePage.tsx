import { Navigate, useLocation } from "react-router";

import { useTemplate } from "../appearance/templateModule";
import { usePageMeta } from "../hooks/usePageMeta";

/** Old single-page anchors now live on their own pages. */
const LEGACY_ANCHORS: Record<string, string> = {
  "#work": "/work",
  "#pitch": "/pitch",
  "#contact": "/contact",
  "#about": "/about",
  "#career": "/about",
  "#stack": "/about",
};

/** The home page belongs to the template (see src/appearance/templates/). */
export function HomePage() {
  usePageMeta();
  const { hash } = useLocation();
  const { Home } = useTemplate();

  const legacyTarget = LEGACY_ANCHORS[hash];
  if (legacyTarget) return <Navigate to={legacyTarget} replace />;

  return <Home />;
}
