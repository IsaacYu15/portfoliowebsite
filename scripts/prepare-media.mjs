import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const publicRoot = path.join(root, "public");
const manifestFile = path.join(root, "src/generated/media-manifest.json");
// Bump this when encoding settings change to invalidate cached derivatives.
const version = "original-images-stream-copy-lossless-posters-v2";
let previous = { images: {}, videos: {} };
try {
  previous = JSON.parse(await fs.readFile(manifestFile, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const manifest = { images: {}, videos: {} };

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const filename = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(filename) : filename;
  }));
  return files.flat().sort();
}

const exists = (filename) => fs.access(filename).then(() => true, () => false);
const outputExists = (src) => exists(path.join(publicRoot, src));
const keyFor = (filename) => path.relative(
  filename.startsWith(publicRoot + path.sep) ? publicRoot : root,
  filename,
).split(path.sep).join("/");

function encode(args) {
  return new Promise((resolve, reject) => {
    if (!ffmpeg) return reject(new Error("No FFmpeg binary is available for this platform."));
    const process = spawn(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args]);
    let errors = "";
    process.stderr.on("data", (chunk) => { errors += chunk; });
    process.on("error", reject);
    process.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exited with ${code}: ${errors}`));
    });
  });
}

async function prepareImage(filename, key, hash, originalBytes) {
  const cached = previous.images[key];
  if (cached?.hash === hash && await outputExists(cached.src)) {
    manifest.images[key] = cached;
    return;
  }
  const metadata = await sharp(filename).metadata();
  const rotated = metadata.orientation >= 5;
  const width = rotated ? metadata.height : metadata.width;
  const height = rotated ? metadata.width : metadata.height;
  if (!width || !height) throw new Error(`Missing image dimensions: ${key}`);
  let src = key;
  if (key.startsWith("src/")) {
    const extension = path.extname(key);
    src = `optimized-media/${key.slice(0, -extension.length)}.${hash}${extension}`;
    const destination = path.join(publicRoot, src);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.copyFile(filename, destination);
  }
  manifest.images[key] = { hash, src, width, height, originalBytes };
  console.log(`Image: ${key} (original bytes, ${width}x${height})`);
}

async function prepareVideo(filename, key, hash, originalBytes) {
  const cached = previous.videos[key];
  if (cached?.hash === hash && await outputExists(cached.src) && await outputExists(cached.poster)) {
    manifest.videos[key] = cached;
    return;
  }
  const stem = `optimized-media/${key.replace(/\.[^.]+$/, "")}.${hash}`;
  const extension = path.extname(filename).toLowerCase();
  const src = extension === ".mp4" ? `${stem}.mp4` : key;
  const poster = `${stem}.poster.webp`;
  await fs.mkdir(path.dirname(path.join(publicRoot, poster)), { recursive: true });
  if (extension === ".mp4") {
    await encode([
      "-i", filename, "-map", "0", "-map_metadata", "0", "-c", "copy",
      "-movflags", "+faststart", path.join(publicRoot, src),
    ]);
  }
  await encode([
    "-i", filename, "-map", "0:v:0", "-frames:v", "1",
    "-c:v", "libwebp", "-lossless", "1", "-pix_fmt", "bgra",
    "-update", "1", path.join(publicRoot, poster),
  ]);
  manifest.videos[key] = { hash, src, poster, originalBytes };
  console.log(`Video: ${key} (original streams, full-resolution lossless poster)`);
}

const files = [
  ...await walk(path.join(publicRoot, "project-media")),
  ...await walk(path.join(root, "src/assets/projects")),
];
for (const filename of files) {
  const extension = path.extname(filename).toLowerCase();
  if (![".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm"].includes(extension)) continue;
  const key = keyFor(filename);
  const content = await fs.readFile(filename);
  const hash = createHash("sha256").update(version).update(content).digest("hex").slice(0, 12);
  if ([".mp4", ".webm"].includes(extension)) await prepareVideo(filename, key, hash, content.length);
  else await prepareImage(filename, key, hash, content.length);
}

await fs.mkdir(path.dirname(manifestFile), { recursive: true });
const json = JSON.stringify(manifest, null, 2) + "\n";
if (!await exists(manifestFile) || await fs.readFile(manifestFile, "utf8") !== json) {
  await fs.writeFile(manifestFile, json);
}
// This directory contains generated files only; never prune source originals.
const generated = path.join(publicRoot, "optimized-media");
const active = new Set([
  ...Object.values(manifest.images).map((image) => image.src),
  ...Object.values(manifest.videos).flatMap((video) => [video.src, video.poster]),
]);
if (await exists(generated)) {
  for (const filename of await walk(generated)) {
    if (!active.has(keyFor(filename))) await fs.unlink(filename);
  }
}
console.log(`Media ready: ${Object.keys(manifest.images).length} original-quality images, ${Object.keys(manifest.videos).length} original-quality videos. No resizing or lossy re-encoding.`);
