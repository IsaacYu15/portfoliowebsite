import { useRef } from "react";
import type { ComponentType } from "react";
import { useDraggable } from "../../components/useDraggable";
import { socialLinks } from "./links";
import "./Contact.css";

/** Small alternating tilts so the icons look hand-placed, like the board notes. */
const tilts = [-4, 3, -2, 4];

interface ContactLinkProps {
  label: string;
  href: string;
  Icon: ComponentType<{ "aria-hidden"?: boolean | "true" }>;
  tilt: number;
}

const ContactLink = ({ label, href, Icon, tilt }: ContactLinkProps) => {
  const element = useRef<HTMLAnchorElement>(null);
  const drag = useDraggable(element);
  const external = !href.startsWith("mailto:");

  return (
    <a
      ref={element}
      href={href}
      aria-label={label}
      title={label}
      className="contact-link"
      style={{ rotate: `${tilt}deg` }}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      draggable={false}
      onPointerDown={drag.onPointerDown}
      onDragStart={drag.onDragStart}
    >
      <span className="contact-link__face">
        <Icon aria-hidden="true" />
      </span>
    </a>
  );
};

const Contact = () => {
  return (
    <nav aria-label="Social links" className="contact-links" data-drag-bounds>
      {socialLinks.map(({ label, href, icon }, index) => (
        <ContactLink
          key={label}
          label={label}
          href={href}
          Icon={icon}
          tilt={tilts[index % tilts.length] ?? 0}
        />
      ))}
    </nav>
  );
};

export default Contact;
