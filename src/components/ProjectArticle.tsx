import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Markdown from "react-markdown";
import { parseArticle, type ProjectImage, type ProjectMediaConfig } from "./projectArticleContent";
import { imageProps, mediaUrl, videoProps } from "../media";
import "./ProjectArticle.css";

const isVideo = (src?: string) => /\.(?:mp4|webm)(?:[?#].*)?$/i.test(src || "");
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type ExpandedImage = { src: string; alt: string };
type ExpandImage = (image: ExpandedImage) => void;

function ImageViewer({ image, onClose }: { image: ExpandedImage; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const scrollRef = useRef({ x: window.scrollX, y: window.scrollY, href: window.location.href });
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

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const gutter = window.innerWidth - root.clientWidth;
    if (!CSS.supports("scrollbar-gutter: stable") && gutter > 0) {
      document.body.style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight) + gutter}px`;
    }
    document.body.style.overflow = "hidden";
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    return () => {
      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      dialog.close();
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      if (triggerRef.current?.isConnected) triggerRef.current.focus({ preventScroll: true });
      if (scrollRef.current.href === window.location.href) {
        window.scrollTo({ left: scrollRef.current.x, top: scrollRef.current.y, behavior: "instant" });
      }
      root.style.scrollBehavior = previousScrollBehavior;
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
        onClick={requestClose}
      >
        <span aria-hidden="true">×</span>
      </button>
      <img src={image.src} alt={image.alt} />
    </dialog>,
    document.body,
  );
}

function DeferredVideo({ src, alt, onError }: {
  src: string;
  alt: string;
  onError: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [nearby, setNearby] = useState(false);
  const [visible, setVisible] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [manual, setManual] = useState(() => prefersReducedMotion() ||
    (typeof navigator !== "undefined" &&
      !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData));
  const media = videoProps(src);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setManual(query.matches ||
      !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!("IntersectionObserver" in window)) {
      setNearby(true);
      setVisible(true);
      return;
    }
    const loader = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setNearby(true);
        loader.disconnect();
      }
    }, { rootMargin: "300px" });
    const playback = new IntersectionObserver(([entry]) => {
      setVisible(!!entry?.isIntersecting);
    });
    loader.observe(video);
    playback.observe(video);
    return () => { loader.disconnect(); playback.disconnect(); };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const update = () => {
      if (nearby && visible && !manual && !document.hidden) {
        void video.play().catch((error: DOMException) => {
          if (error.name === "NotAllowedError") setBlocked(true);
        });
      } else video.pause();
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      video.pause();
    };
  }, [nearby, visible, manual]);

  return (
    <video
      ref={videoRef}
      src={nearby ? media.src : undefined}
      poster={nearby ? media.poster : undefined}
      data-media-src={src}
      title="Demo"
      aria-label={alt}
      muted
      loop
      playsInline
      autoPlay={!manual && visible}
      controls={manual || blocked}
      preload={nearby ? "metadata" : "none"}
      onError={onError}
    />
  );
}

function ImageVisual({ image, onExpand }: {
  image: ProjectImage;
  onExpand: ExpandImage;
}) {
  const [failed, setFailed] = useState(false);
  if (image.src && !failed && isVideo(image.src)) {
    return <DeferredVideo src={image.src} alt={image.alt} onError={() => setFailed(true)} />;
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
        {...imageProps(image.src)}
        data-media-src={image.src}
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
        onClick={() => onExpand({ src: mediaUrl(image.src!), alt: image.alt })}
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
            {image.label && <span className="project-media__label">{image.label}</span>}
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
                {...imageProps(src)}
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
                  onClick={() => onExpand({ src: mediaUrl(src), alt: alt || "" })}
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
