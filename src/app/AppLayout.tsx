import { Outlet } from "react-router";

import { AppearanceProvider } from "../appearance/AppearanceProvider";
import { useTemplate } from "../appearance/templateModule";
import styles from "./App.module.css";
import { ErrorBoundary } from "./ErrorBoundary";
import { ScrollManager } from "./ScrollManager";

function TemplateLayout() {
  const { Shell } = useTemplate();
  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>
      <Shell>
        <main id="main" tabIndex={-1} className={styles.main}>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </Shell>
      <ScrollManager />
    </div>
  );
}

/** Every public page: the admin's chosen template wraps the routed page. */
export function AppLayout() {
  return (
    <AppearanceProvider>
      <TemplateLayout />
    </AppearanceProvider>
  );
}
