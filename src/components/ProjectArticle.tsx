import { useMemo, useState } from "react";
import Markdown from "react-markdown";
import { parseArticle, type ProjectImage, type ProjectMediaConfig } from "./projectArticleContent";
import "./ProjectArticle.css";

const imageUrl = (src: string) => /^(?:[a-z]+:|\/\/|\/)/i.test(src)
  ? src
  : `${import.meta.env.BASE_URL}${src.replace(/^\.\//, "")}`;

const isVideo = (src?: string) => /\.(?:mp4|webm)(?:[?#].*)?$/i.test(src || "");
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function ImageVisual({ image }: { image: ProjectImage }) {
  const [failed, setFailed] = useState(false);
  if (image.src && !failed && isVideo(image.src)) {
    const still = prefersReducedMotion();
    return (
      <video
        src={imageUrl(image.src)}
        title="Demo"
        aria-label={image.alt}
        muted
        loop
        playsInline
        autoPlay={!still}
        controls={still}
        preload="metadata"
        onError={() => setFailed(true)}
      />
    );
  }
  if (!image.src || failed) {
    return (
      <span className="project-media__placeholder">
        <svg viewBox="0 0 64 48" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="62" height="46" rx="3" />
          <circle cx="44" cy="14" r="5" />
          <path d="M2 37L20 19L37 36L46 27L62 43" />
        </svg>
        <span>{image.alt}</span>
        <span className="project-media__placeholder-note">
          {failed ? (isVideo(image.src) ? "Video unavailable" : "Image unavailable") : "Image placeholder"}
        </span>
        {failed && isVideo(image.src) && (
          <button type="button" onClick={() => setFailed(false)}>
            Retry video
          </button>
        )}
      </span>
    );
  }
  return (
    <img
      src={imageUrl(image.src)}
      alt={image.alt}
      loading="lazy"
      decoding="async"
      onLoad={(event) => { event.currentTarget.dataset.loaded = "true"; }}
      onError={() => setFailed(true)}
    />
  );
}

function MediaLayout({ config }: {
  config: ProjectMediaConfig;
}) {
  return (
    <div className={`project-media project-media--${config.layout}`}>
      {config.images.map((image, index) => (
        <figure
          className={`project-media__item${image.size ? ` project-media__item--${image.size}` : ""}${
            image.fit ? ` project-media__item--${image.fit}` : ""}`}
          key={`${image.src || image.alt}-${index}`}
        >
          <div className="project-media__visual">
            <ImageVisual key={image.src || image.alt} image={image} />
          </div>
        </figure>
      ))}
    </div>
  );
}

function ArticleText({ source }: { source: string }) {

  return (
    <div className="project-article-section__text">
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
              src={src ? imageUrl(src) : undefined}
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
        {source}
      </Markdown>
    </div>
  );
}

export default function ProjectArticle({ source }: { source: string }) {
  const sections = useMemo(() => parseArticle(source), [source]);

  return (
    <>
      {sections.map((section, index) => {
        const split = section.media?.layout === "split" ? section.media : undefined;
        const hasGrid = section.blocks.some((block) => block.type === "media" && block.config.layout === "grid");
        return (
          <section
            key={index}
            className={`project-article-section${split
              ? ` project-article-section--split${split.side === "left" ? " project-article-section--media-left" : ""}`
              : hasGrid ? " project-article-section--grid" : ""}`}
          >
            {split ? (
              <>
                <ArticleText source={section.content} />
                <MediaLayout config={split} />
              </>
            ) : section.blocks.map((block, blockIndex) => (
              block.type === "text"
                ? <ArticleText key={blockIndex} source={block.content} />
                : <MediaLayout key={blockIndex} config={block.config} />
            ))}
          </section>
        );
      })}
    </>
  );
}
