import { useEffect } from "react";
import Markdown from "react-markdown";
import { AiOutlineGithub, AiOutlinePlayCircle, AiOutlineFileText, AiOutlineLink } from "react-icons/ai";
import type { ProjectResource } from "../types";
import projects from "../sections/project/data";
import "./ProjectPage.css";
const resourceIcons = {
  github: AiOutlineGithub,
  video: AiOutlinePlayCircle,
  notes: AiOutlineFileText,
  link: AiOutlineLink,
};

const articles = import.meta.glob<string>("../content/projects/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const Metadata = ({ label, value }: {
  label: string;
  value: string | readonly string[] | undefined;
}) => {
  const values = (typeof value === "string" ? [value] : value || [])
    .filter((item) => item.trim());
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {values.length
          ? values.map((item) => <span key={item}>{item}</span>)
          : <span className="project-detail__placeholder">To add</span>}
      </dd>
    </div>
  );
};

const ProjectPage = ({ slug }: { slug: string }) => {
  const project = projects.find((item) => item.slug === slug);
  const article = articles[`../content/projects/${slug}.md`];
  const github = project?.link.startsWith("https://github.com/");
  const video = /youtu(?:be\.com|\.be)/.test(project?.link || "");
  const links: ProjectResource[] = project ? [
    {
      label: github ? "GitHub repository" : video ? "Watch video" : "Project link",
      href: project.link,
      icon: github ? "github" : video ? "video" : "link",
    },
    ...(project.links || []).filter((link) => link.href !== project.link),
  ] : [];

  useEffect(() => {
    document.title = `${project?.title || "Project not found"} — Isaac Yu`;
    return () => {
      document.title = "Isaac Yu — Portfolio";
    };
  }, [project]);

  if (!project) {
    return (
      <main className="project-detail project-detail--missing" data-project-detail={slug}>
        <h1 className="project-detail__title" tabIndex={-1}>Project not found</h1>
        <p>This project address doesn’t match a published project.</p>
        <a href="#projects">Projects</a>
      </main>
    );
  }

  return (
    <main className="project-detail" data-project-detail={slug}>
      <section className="project-detail__first-screen" aria-label={`${project.title} overview`}>
        <div className="project-detail__cover">
          <img
            className="project-detail__cover-image"
            src={project.source[0]}
            alt={`${project.title} cover`}
            onLoad={(event) => { event.currentTarget.dataset.loaded = "true"; }}
            onError={(event) => { event.currentTarget.dataset.loaded = "true"; }}
          />
        </div>
        <header className="project-detail__intro">
          <h1 className="project-detail__title" tabIndex={-1}>{project.title}</h1>
          <div className="project-detail__summary">
            <p>{project.desc}</p>
          </div>
          <dl className="project-detail__metadata">
            <Metadata label="Contributors" value={project.contributors} />
            <Metadata label="Duration" value={project.duration} />
            <Metadata label="Tools" value={project.tools} />
            <div>
              <dt>Links</dt>
              <dd>
                <ul className="project-resource-links">
                  {links.map((link) => {
                    const Icon = resourceIcons[link.icon || "link"];
                    return (
                      <li key={link.href}>
                        <a href={link.href} target="_blank" rel="noopener noreferrer">
                          <Icon aria-hidden="true" />
                          <span>{link.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </dd>
            </div>
          </dl>
        </header>
      </section>
      <div className="project-detail__body">
        <article className="project-article" aria-label={`${project.title} write-up`}>
          {article ? (
            <Markdown
              skipHtml
              components={{
                a: ({ href, children, title }) => (
                  <a
                    href={href}
                    title={title}
                    target={/^https?:\/\//i.test(href || "") ? "_blank" : undefined}
                    rel={/^https?:\/\//i.test(href || "") ? "noopener noreferrer" : undefined}
                  >
                    {children}
                  </a>
                ),
                img: ({ src, alt, title }) => (
                  <img
                    src={src && !/^(?:[a-z]+:|\/\/)/i.test(src)
                      ? `${import.meta.env.BASE_URL}${src.replace(/^\.?\//, "")}`
                      : src}
                    alt={alt || ""}
                    title={title}
                    loading="lazy"
                    decoding="async"
                    onLoad={(event) => { event.currentTarget.dataset.loaded = "true"; }}
                    onError={(event) => { event.currentTarget.dataset.loaded = "true"; }}
                  />
                ),
              }}
            >
              {article}
            </Markdown>
          ) : (
            <div className="project-article__empty">
              <h2>Write-up coming soon</h2>
              <p>A closer look at this project will live here.</p>
            </div>
          )}
        </article>
      </div>
    </main>
  );
};

export default ProjectPage;
