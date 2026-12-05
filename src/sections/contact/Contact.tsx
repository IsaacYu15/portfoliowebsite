import {
  AiOutlineYoutube,
  AiOutlineLinkedin,
  AiOutlineGithub,
  AiOutlineMail,
} from "react-icons/ai";
const links = [
  { label: "Email Isaac", href: "mailto:isaachhyu@gmail.com", icon: AiOutlineMail },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/isaac-yu-11010522a/",
    icon: AiOutlineLinkedin,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCrXvYNZslV1yCXd2Rz7Z9gw",
    icon: AiOutlineYoutube,
  },
  { label: "GitHub", href: "https://github.com/IsaacYu15", icon: AiOutlineGithub },
];

const Contact = () => {
  return (
    <nav
      aria-label="Social links"
      className="mt-12 flex w-full justify-end gap-8 border-t-2 border-pine"
    >
      {links.map(({ label, href, icon: Icon }) => (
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
