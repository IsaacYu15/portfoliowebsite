import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Markdown from "react-markdown";
import { parseArticle, type ProjectImage, type ProjectMediaConfig } from "./projectArticleContent";
import "./ProjectArticle.css";

const imageUrl = (src: string) => /^(?:[a-z]+:|\/\/|\/)/i.test(src)
  ? src
  : `${import.meta.env.BASE_URL}${src.replace(/^\.\//, "")}`;

const isVideo = (src?: string) => /\.(?:mp4|webm)(?:[?#].*)?$/i.test(src || "");
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type ExpandedImage = { src: string; alt: string };
type ExpandImage = (image: ExpandedImage) => void;

function ImageViewer({ image, onClose }: { image: ExpandedImage; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const [closing, setClosing] = useState(false);

  const requestClose = () => {
    if (prefersReducedMotion()) onClose();
    else setClosing(true);
  };

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onClose, 180);
    return () => window.clearTimeout(timer);
  }, [closing, onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="project-image-viewer"
      data-closing={closing || undefined}
      aria-label={image.alt || "Image preview"}
      aria-description="Use the close button, click outside the image, or press Escape to close."
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}
    >
      <button
        type="button"
        className="project-image-viewer__close"
        aria-label="Close image preview"
        autoFocus
        onClick={requestClose}
      >
        <span aria-hidden="true">×</span>
      </button>
      <img src={image.src} alt={image.alt} />
    </dialog>,
    document.body,
  );
}

function ImageVisual({ image, onExpand }: { image: ProjectImage; onExpand: ExpandImage }) {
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
    <>
      <img
        src={imageUrl(image.src)}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        onLoad={(event) => { event.currentTarget.dataset.loaded = "true"; }}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className="project-image-expand"
        aria-label={`Enlarge image: ${image.alt || "Project image"}`}
        onClick={() => onExpand({ src: imageUrl(image.src!), alt: image.alt })}
      />
    </>
  );
}

function MediaLayout({ config, onExpand }: {
  config: ProjectMediaConfig;
  onExpand: ExpandImage;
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
            <ImageVisual key={image.src || image.alt} image={image} onExpand={onExpand} />
          </div>
        </figure>
      ))}
    </div>
  );
}

function ArticleText({ source, onExpand }: { source: string; onExpand: ExpandImage }) {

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
            <span className="project-inline-image">
              <img
                src={src ? imageUrl(src) : undefined}
                alt={alt || ""}
                title={title}
                loading="lazy"
                decoding="async"
                onLoad={(event) => { event.currentTarget.dataset.loaded = "true"; }}
                onError={(event) => { event.currentTarget.dataset.loaded = "true"; }}
              />
              {src && (
                <button
                  type="button"
                  className="project-image-expand"
                  aria-label={`Enlarge image: ${alt || "Project image"}`}
                  onClick={() => onExpand({ src: imageUrl(src), alt: alt || "" })}
                />
              )}
            </span>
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
  const [expandedImage, setExpandedImage] = useState<ExpandedImage | null>(null);

  useEffect(() => { setExpandedImage(null); }, [source]);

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
                <ArticleText source={section.content} onExpand={setExpandedImage} />
                <MediaLayout config={split} onExpand={setExpandedImage} />
              </>
            ) : section.blocks.map((block, blockIndex) => (
              block.type === "text"
                ? <ArticleText key={blockIndex} source={block.content} onExpand={setExpandedImage} />
                : <MediaLayout key={blockIndex} config={block.config} onExpand={setExpandedImage} />
            ))}
          </section>
        );
      })}
      {expandedImage && (
        <ImageViewer image={expandedImage} onClose={() => setExpandedImage(null)} />
      )}
    </>
  );
}
