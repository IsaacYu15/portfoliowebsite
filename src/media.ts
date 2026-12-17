import manifest from "./generated/media-manifest.json";

interface ImageInfo {
  src: string;
  width: number;
  height: number;
}

interface VideoInfo {
  src: string;
  poster: string;
}

const images: Record<string, ImageInfo> = manifest.images;
const videos: Record<string, VideoInfo> = manifest.videos;
const keyFor = (src: string) => src.replace(/^\.\//, "");

export const mediaUrl = (src: string) => /^(?:[a-z]+:|\/\/|\/)/i.test(src)
  ? src
  : `${import.meta.env.BASE_URL}${keyFor(src)}`;

export function imageProps(src: string | undefined) {
  const image = src ? images[keyFor(src)] : undefined;
  return {
    src: src ? mediaUrl(image?.src || src) : undefined,
    width: image?.width,
    height: image?.height,
  };
}

export function videoProps(src: string) {
  const video = videos[keyFor(src)];
  return {
    src: mediaUrl(video?.src || src),
    poster: video ? mediaUrl(video.poster) : undefined,
  };
}
