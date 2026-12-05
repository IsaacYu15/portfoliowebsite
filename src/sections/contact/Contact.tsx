import { socialLinks } from "./links";

const Contact = () => {
  return (
    <nav
      aria-label="Social links"
      className="mt-12 flex w-full justify-end gap-8 border-t-2 border-pine"
    >
      {socialLinks.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          className="mt-3 text-[2rem] text-pine transition-colors duration-250 hover:text-sage"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
};

export default Contact;
