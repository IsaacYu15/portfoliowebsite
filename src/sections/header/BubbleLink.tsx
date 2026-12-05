import type { ReactNode } from "react";
import "./BubbleLink.css";

interface BubbleLinkProps {
  href: string;
  label: string;
  external?: boolean;
  icon?: ReactNode;
}

const BubbleLink = ({ href, label, external = false, icon }: BubbleLinkProps) => (
  <a
    href={href}
    className={`nav-bubble${icon ? " nav-bubble--icon" : ""}`}
    aria-label={label}
    title={icon ? label : undefined}
    target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined}
  >
    {icon ?? label}
  </a>
);

export default BubbleLink;
