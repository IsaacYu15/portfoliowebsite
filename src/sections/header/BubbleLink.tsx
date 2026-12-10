import type { ReactNode } from "react";
import "./BubbleLink.css";

interface BubbleLinkProps {
  href: string;
  label: string;
  external?: boolean;
  icon?: ReactNode;
  active?: boolean;
}

const BubbleLink = ({ href, label, external = false, icon, active = false }: BubbleLinkProps) => (
  <a
    href={href}
    className={`nav-bubble${icon ? " nav-bubble--icon" : ""}`}
    aria-label={label}
    aria-current={active ? "location" : undefined}
    data-active={active}
    title={icon ? label : undefined}
    target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined}
  >
    {icon ?? label}
  </a>
);

export default BubbleLink;
