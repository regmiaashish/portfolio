import { NAV_LINKS } from "../../../components/layout/navLinks";
import { TransitionNavLink } from "../../../components/motion/TransitionLink";

interface SiteNavProps {
  className?: string;
  linkClassName?: string;
  label?: string;
}

/** The main navigation as a plain list, for templates to style. Current page: aria-current. */
export function SiteNav({ className, linkClassName, label = "Main" }: SiteNavProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul>
        {NAV_LINKS.map((link) => (
          <li key={link.to}>
            <TransitionNavLink to={link.to} className={linkClassName}>
              {link.label}
            </TransitionNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
