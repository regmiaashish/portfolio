import type { ReactNode } from "react";

import { Footer } from "../../../components/layout/Footer";
import { Header } from "../../../components/layout/Header";
import { StatusBar } from "../../../components/layout/StatusBar";
import { Section } from "../../../components/layout/Section";
import { TransitionLink } from "../../../components/motion/TransitionLink";
import { AboutTeaser } from "../../../components/sections/AboutTeaser";
import { ContactBand } from "../../../components/sections/ContactBand";
import { Hero } from "../../../components/sections/Hero";
import { ProjectGrid } from "../../../components/sections/ProjectGrid";
import { useContent } from "../../../hooks/useContent";
import styles from "../../../pages/Page.module.css";

const FEATURED_COUNT = 3;

export function ConsoleShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="console-backdrop" aria-hidden="true" />
      <Header />
      <StatusBar />
      {children}
      <Footer />
    </>
  );
}

export function ConsoleHome() {
  const { projects } = useContent().content;
  return (
    <>
      <Hero />
      <Section
        id="featured"
        label="~/work"
        title="Selected work"
        intro="Production backends and AI integrations."
        action={
          <TransitionLink to="/work" className={styles.sectionLink}>
            All {projects.length} projects
          </TransitionLink>
        }
      >
        <ProjectGrid projects={projects.slice(0, FEATURED_COUNT)} label="Featured projects" />
      </Section>
      <AboutTeaser />
      <ContactBand />
    </>
  );
}
