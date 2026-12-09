import { useContent } from "../../../hooks/useContent";

/** Social links and email as plain links (external ones open in a new tab, announced). */
export function Socials({ className, withEmail = true }: { className?: string; withEmail?: boolean }) {
  const { profile } = useContent().content;
  return (
    <ul className={className} aria-label="Elsewhere">
      {profile.socials.map((social) => (
        <li key={social.href}>
          <a href={social.href} target="_blank" rel="noopener noreferrer">
            {social.label}
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
      {withEmail && (
        <li>
          <a href={`mailto:${profile.email}`}>Email</a>
        </li>
      )}
    </ul>
  );
}
