export type MediaLayout = "split" | "full" | "grid" | "row";

export interface ProjectImage {
  /** Image path, or a video path ending in .mp4/.webm (plays muted on loop). */
  src?: string;
  alt: string;
  caption?: string;
  label?: string;
  size?: "wide" | "tall" | "small" | "square";
  /** "contain" shows the whole image (e.g. small sprites) instead of cropping. */
  fit?: "contain";
}

export interface ProjectMediaConfig {
  layout: MediaLayout;
  side?: "left" | "right";
  images: ProjectImage[];
}

export type ArticleBlock =
  | { type: "text"; content: string }
  | { type: "media"; config: ProjectMediaConfig };

export interface ArticleSection {
  content: string;
  media?: ProjectMediaConfig;
  blocks: ArticleBlock[];
}

function parseMedia(source: string): ProjectMediaConfig | undefined {
  try {
    const value = JSON.parse(source);
    if (!value || !["split", "full", "grid", "row"].includes(value.layout)) return;
    if (value.side !== undefined && !["left", "right"].includes(value.side)) return;
    if (!Array.isArray(value.images) || !value.images.length) return;
    if (!value.images.every((image: unknown) => {
      if (!image || typeof image !== "object") return false;
      const item = image as Record<string, unknown>;
      return typeof item.alt === "string"
        && (item.src === undefined || typeof item.src === "string")
        && (item.caption === undefined || typeof item.caption === "string")
        && (item.label === undefined || typeof item.label === "string")
        && (item.size === undefined || ["wide", "tall", "small", "square"].includes(String(item.size)))
        && (item.fit === undefined || item.fit === "contain");
    })) return;
    return value;
  } catch {
    return;
  }
}

// Level-two headings and explicit section breaks start sections outside code fences.
export function parseArticle(source: string): ArticleSection[] {
  const sections: ArticleSection[] = [];
  let lines: string[] = [];
  let blocks: ArticleBlock[] = [];
  let fence: { character: string; length: number; media: boolean } | undefined;
  let mediaLines: string[] = [];

  const flushText = () => {
    const content = lines.join("\n").trim();
    if (content) blocks.push({ type: "text", content });
    lines = [];
  };

  const flush = () => {
    flushText();
    if (blocks.length) {
      const mediaBlocks = blocks.filter((block) => block.type === "media");
      sections.push({
        content: blocks.filter((block) => block.type === "text")
          .map((block) => block.content).join("\n\n"),
        media: mediaBlocks.length === 1 ? mediaBlocks[0]?.config : undefined,
        blocks,
      });
    }
    blocks = [];
  };

  for (const line of source.split(/\r?\n/)) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    const delimiter = marker?.[1] || "";
    const info = marker?.[2]?.trim() || "";
    if (fence) {
      const closes = delimiter.charAt(0) === fence.character
        && delimiter.length >= fence.length && !info;
      if (fence.media) {
        mediaLines.push(line);
        if (closes) {
          const config = parseMedia(mediaLines.slice(1, -1).join("\n"));
          if (config) {
            flushText();
            blocks.push({ type: "media", config });
          } else lines.push(...mediaLines);
          mediaLines = [];
        }
      } else lines.push(line);
      if (closes) fence = undefined;
      continue;
    }
    if (marker) {
      const isMedia = info === "project-media";
      fence = {
        character: delimiter.charAt(0),
        length: delimiter.length,
        media: isMedia,
      };
      if (isMedia) mediaLines = [line];
      else lines.push(line);
      continue;
    }
    if (line.trim() === "<!-- section -->") {
      flush();
      continue;
    }
    if (/^ {0,3}##(?:\s|$)/.test(line)) flush();
    lines.push(line);
  }
  if (mediaLines.length) lines.push(...mediaLines);
  flush();
  return sections;
}
