import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArticle } from "../src/components/projectArticleContent.ts";
import ffmpeg from "ffmpeg-static";

const root = fileURLToPath(new URL("../", import.meta.url));
const build = path.join(root, "build");
const manifest = JSON.parse(await fs.readFile(path.join(root, "src/generated/media-manifest.json"), "utf8"));
const originalFile = (key) => path.join(root, key.startsWith("src/") ? key : `public/${key}`);
const mediaHash = (filename, firstFrame = false) => new Promise((resolve, reject) => {
  const args = firstFrame
    ? ["-map", "0:v:0", "-frames:v", "1", "-pix_fmt", "bgra", "-c:v", "rawvideo", "-f", "hash"]
    : ["-map", "0", "-c", "copy", "-f", "streamhash"];
  const process = spawn(ffmpeg, ["-hide_banner", "-loglevel", "error", "-i", filename,
    ...args, "-hash", "sha256", "-"]);
  let output = "";
  let errors = "";
  process.stdout.on("data", (chunk) => { output += chunk; });
  process.stderr.on("data", (chunk) => { errors += chunk; });
  process.on("error", reject);
  process.on("close", (code) => code === 0 ? resolve(output.trim()) : reject(new Error(errors)));
});
for (const [key, image] of Object.entries(manifest.images)) {
  const [source, served] = await Promise.all([
    fs.readFile(originalFile(key)), fs.readFile(path.join(build, image.src)),
  ]);
  assert.ok(source.equals(served), `Served image must match original bytes: ${key}`);
  assert.equal(image.candidates, undefined, "No reduced-resolution image selection");
}
for (const [key, video] of Object.entries(manifest.videos)) {
  assert.ok(existsSync(path.join(build, video.src)), video.src);
  assert.ok(existsSync(path.join(build, video.poster)), video.poster);
  assert.equal(await mediaHash(originalFile(key)), await mediaHash(path.join(build, video.src)),
    `Video and audio streams must remain unchanged: ${key}`);
  assert.equal(await mediaHash(originalFile(key), true), await mediaHash(path.join(build, video.poster), true),
    `Poster must preserve full-resolution first-frame pixels: ${key}`);
  if (video.src.startsWith("optimized-media/")) {
    const bytes = await fs.readFile(path.join(build, video.src));
    const atoms = [];
    for (let offset = 0; offset + 8 <= bytes.length;) {
      const size = bytes.readUInt32BE(offset);
      atoms.push(bytes.toString("ascii", offset + 4, offset + 8));
      if (!size) break;
      offset += size === 1 ? Number(bytes.readBigUInt64BE(offset + 8)) : size;
    }
    assert.ok(atoms.indexOf("moov") >= 0 && atoms.indexOf("moov") < atoms.indexOf("mdat"), "Fast-start MP4");
  }
}
for (const name of await fs.readdir(path.join(root, "src/content/projects"))) {
  if (!name.endsWith(".md")) continue;
  const article = await fs.readFile(path.join(root, "src/content/projects", name), "utf8");
  for (const section of parseArticle(article)) {
    for (const block of section.blocks.filter((item) => item.type === "media")) {
      for (const image of block.config.images) {
        if (!image.src?.startsWith("./project-media/")) continue;
        const key = image.src.slice(2);
        assert.ok(manifest.images[key] || manifest.videos[key], `Manifest missing ${key}`);
      }
    }
  }
}
console.log("Quality checks passed: original image bytes, unchanged video/audio stream hashes, lossless full-resolution poster pixels, and fast-start MP4 metadata.");

const browser = [
  process.env.BROWSER_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((filename) => filename && existsSync(filename));
assert.ok(browser, "Install Chrome/Chromium or set BROWSER_PATH to run browser checks.");

const requests = [];
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".webp": "image/webp", ".png": "image/png", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".mp4": "video/mp4", ".ttf": "font/ttf" };
const server = http.createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  requests.push(pathname);
  const relative = pathname.replace(/^\/portfolio\//, "");
  const filename = path.resolve(build, relative || "index.html");
  if (!pathname.startsWith("/portfolio/") || !filename.startsWith(build + path.sep)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const bytes = await fs.readFile(filename);
    response.setHeader("Content-Type", types[path.extname(filename)] || "application/octet-stream");
    response.setHeader("Accept-Ranges", "bytes");
    const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(Number(range[2] || bytes.length - 1), bytes.length - 1);
      response.writeHead(206, { "Content-Range": `bytes ${start}-${end}/${bytes.length}`,
        "Content-Length": end - start + 1 });
      response.end(bytes.subarray(start, end + 1));
    } else {
      response.setHeader("Content-Length", bytes.length);
      response.end(bytes);
    }
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-media-check-"));
const chrome = spawn(browser, ["--headless=new", "--disable-gpu", "--no-first-run",
  "--no-default-browser-check", "--remote-debugging-port=0", "--remote-debugging-address=127.0.0.1",
  "--disable-features=OverlayScrollbar", `--user-data-dir=${path.join(temporary, "profile")}`,
  "--window-size=1440,1000", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let socket;
let send;
try {
  let port;
  for (let attempt = 0; attempt < 150; attempt++) {
    try {
      port = (await fs.readFile(path.join(temporary, "profile/DevToolsActivePort"), "utf8")).split("\n")[0].trim();
      if (Number(port) > 0) break;
    } catch { /* Chrome can briefly lock this file while writing it on Windows. */ }
    await sleep(100);
  }
  assert.ok(Number(port) > 0, "Browser debugger started");
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    clearTimeout(request.timer);
    if (message.error) request.reject(new Error(JSON.stringify(message.error)));
    else request.resolve(message.result);
  });
  send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`CDP timeout: ${method}`));
    }, 10000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async (expression) => {
    for (let attempt = 0; attempt < 150; attempt++) {
      if (await evaluate(expression)) return;
      await sleep(50);
    }
    throw new Error(`Condition not met: ${expression}`);
  };
  const navigate = async (slug) => {
    await send("Page.navigate", {
      url: `http://127.0.0.1:${server.address().port}/portfolio/#/projects/${slug}`,
    });
    await waitFor(`!!document.querySelector('[data-project-detail="${slug}"]')`);
    await evaluate("document.fonts.ready");
    await sleep(250);
  };
  await send("Runtime.enable");
  await navigate("robotics-animator");
  await waitFor("document.querySelector('.project-detail__cover-image').naturalWidth > 0");
  assert.ok(await evaluate("document.querySelector('.project-detail__cover-image').currentSrc.includes('/project-media/robotics-animator/robot.')"));
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-article h2')].map(h => h.textContent)"), [
    "Software Architecture", "Hardware Architecture", "Interface and Design",
    "Animation Timeline and Live Mode", "Easing Curves", "Some Animations I Made!",
  ]);
  assert.deepEqual(await evaluate("[...document.querySelector('.project-detail__metadata-grid').children].map(s => s.textContent)"), [
    "TypeScript", "React", "Next.js", "Node.js", "Three.js",
    "Go", "Docker", "PostgreSQL", "Arduino",
  ]);
  assert.ok(await evaluate("!!document.querySelector('.project-resource-links a[href=\"https://www.youtube.com/watch?v=HW6DJN8scOM\"]')"));
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--split img')].map(img => img.dataset.mediaSrc.split('/').pop())"), [
    "architecture.png", "setup.png",
  ]);
  await evaluate("document.querySelector('.project-media--split img').scrollIntoView({block:'center',behavior:'instant'})");
  await waitFor("[...document.querySelectorAll('.project-media--split img')].every(img => img.naturalWidth > 0)");
  assert.equal(await evaluate("document.querySelectorAll('.project-media__placeholder').length"), 0);
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--full video')].map(v => v.dataset.mediaSrc.split('/').pop())"), [
    "layout-demo.mp4", "live-mode.mp4", "easing-curves.mp4",
  ]);
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--row video')].map(v => v.dataset.mediaSrc.split('/').pop())"), [
    "annoyance.mp4", "disbelief.mp4",
  ]);
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--grid img')].map(img => img.dataset.mediaSrc.split('/').pop())"), [
    "V1.png", "moodboard.png", "V3.png", "design-system.png",
  ]);
  await evaluate("document.querySelector('.project-media--grid').scrollIntoView({block:'center',behavior:'instant'})");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--grid .project-media__label')].map(label => ({text: label.textContent, image: label.parentElement.querySelector('img').dataset.mediaSrc.split('/').pop()}))"), [
    { text: "Figma Version 1", image: "V1.png" },
    { text: "Figma Version 3", image: "V3.png" },
  ]);
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--row .project-media__label')].map(label => label.textContent)"), [
    "Annoyance", "Disbelief",
  ]);
  assert.ok(await evaluate("[...document.querySelectorAll('.project-media__label')].every(label => { const style = getComputedStyle(label); return style.bottom === '12px' && style.left === '12px' && style.color === 'rgb(255, 255, 255)' && style.borderRadius === '8px' && style.pointerEvents === 'none'; })"), "Version badges sit bottom-left without blocking image expansion");
  await waitFor("[...document.querySelectorAll('.project-media--grid img')].every(img => img.naturalWidth > 0)");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.project-media--grid img')].map(img => getComputedStyle(img).objectFit)"), [
    "contain", "cover", "contain", "cover",
  ], "Figma mockups remain uncropped while moodboard and design system fill their frames");
  assert.ok(await evaluate("[...document.querySelectorAll('.project-media--grid .project-media__visual')].every(el => { const style = getComputedStyle(el); return style.aspectRatio === '16 / 9' && style.borderTopWidth === '0px' && style.borderRadius === '0px' && style.backgroundColor === 'rgba(0, 0, 0, 0)'; })"), "Design images use borderless transparent 16:9 frames");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.project-media--grid')).gridTemplateColumns.split(' ').length"), 2, "Design grid has two desktop columns");
  for (const clip of ["layout-demo.mp4", "live-mode.mp4", "easing-curves.mp4", "annoyance.mp4", "disbelief.mp4"]) {
    await evaluate(`window.roboticsVideo = [...document.querySelectorAll('video')].find(v => v.dataset.mediaSrc.endsWith('/${clip}')); roboticsVideo.scrollIntoView({block:'center',behavior:'instant'})`);
    await waitFor("roboticsVideo.readyState >= 2 && !roboticsVideo.paused");
  }
  assert.ok(await evaluate("document.querySelectorAll('.project-media--row video')[0].getBoundingClientRect().left < document.querySelectorAll('.project-media--row video')[1].getBoundingClientRect().left"), "Annoyance appears left of disbelief on desktop");
  console.log("Robotics Animator checks passed: metadata, design grid, video order, and playback of all five clips.");
  await navigate("gesture-controlled-gaming");
  assert.ok(await evaluate("document.querySelector('.project-detail__cover-image').currentSrc.includes('/optimized-media/')"));
  const initial = await evaluate("[...document.querySelectorAll('video')].map(v => ({src:v.getAttribute('src'), key:v.dataset.mediaSrc}))");
  assert.equal(initial.length, 3);
  assert.equal(initial.at(-1).src, null, "Distant video has no source on initial load");
  assert.ok(!requests.some((url) => url.includes("spark-score") && url.endsWith(".mp4")), "Distant video not downloaded");
  await evaluate("window.firstVideo=document.querySelector('video'); window.scrollTo({top:firstVideo.getBoundingClientRect().top+scrollY-150,behavior:'instant'})");
  await waitFor("!!firstVideo.getAttribute('src') && firstVideo.readyState >= 2");
  assert.ok(await evaluate("firstVideo.currentSrc.includes('/optimized-media/')"));
  assert.ok(await evaluate("!!firstVideo.poster"));
  await waitFor("!firstVideo.paused");
  await evaluate("window.scrollTo({top:0,behavior:'instant'})");
  await waitFor("firstVideo.paused");
  console.log("Video checks passed: no distant download, near-viewport loading, original-quality source/poster, autoplay, and off-screen pause.");

  await navigate("raytracing");
  await evaluate("window.openerButton=document.querySelector('.project-image-expand'); openerButton.scrollIntoView({block:'center',behavior:'instant'}); openerButton.focus({preventScroll:true})");
  await waitFor("document.querySelector('.project-media img').complete");
  const snapshot = () => evaluate(`(() => {
    const r=openerButton.getBoundingClientRect();
    return {x:r.x,y:r.y,width:r.width,height:r.height,scrollY,bodyWidth:document.body.getBoundingClientRect().width};
  })()`);
  const before = await snapshot();
  assert.ok(await evaluate("document.querySelector('.project-media img').currentSrc.endsWith('/notes-triangle-test.png')"));
  assert.ok(await evaluate("!document.querySelector('.project-media img').hasAttribute('srcset')"));
  const capture = async (name) => {
    const image = await send("Page.captureScreenshot", { format: "png" });
    await fs.writeFile(path.join(temporary, name), Buffer.from(image.data, "base64"));
  };
  await capture("before.png");
  await evaluate("openerButton.click()");
  await waitFor("!!document.querySelector('.project-image-viewer[open]')");
  await sleep(220);
  assert.deepEqual(await snapshot(), before, "No geometry or scroll change on open");
  const blur = await evaluate("getComputedStyle(document.querySelector('.project-image-viewer'),'::backdrop').backdropFilter");
  assert.equal(blur, "blur(12px)");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.project-image-viewer')).animationName"), "none", "No opacity backdrop root on dialog");
  assert.ok(await evaluate("document.querySelector('.project-image-viewer img').src.endsWith('/notes-triangle-test.png')"), "Viewer loads original");
  await capture("blurred.png");
  await evaluate("document.querySelector('.project-image-viewer img').click()");
  assert.equal(await evaluate("document.querySelector('.project-image-viewer').dataset.closing"), undefined, "Image click stays open");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await waitFor("!!document.querySelector('.project-image-viewer[data-closing]')");
  await waitFor("!document.querySelector('.project-image-viewer')");
  assert.deepEqual(await snapshot(), before, "No geometry or scroll change on close");
  assert.ok(await evaluate("document.activeElement === openerButton"), "Focus restored");
  await evaluate("openerButton.click()");
  await waitFor("!!document.querySelector('.project-image-viewer[open]')");
  await evaluate("document.querySelector('.project-image-viewer__close').click()");
  await waitFor("!document.querySelector('.project-image-viewer')");
  assert.deepEqual(await snapshot(), before, "No shift after repeated use");
  console.log("Viewer checks passed: blur, original image, fade-out, Escape/close button, focus, and exact scroll/layout preservation.");

  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await navigate("procedural-animation");
  await evaluate("window.manualVideo=document.querySelector('video'); manualVideo.scrollIntoView({block:'center',behavior:'instant'})");
  await waitFor("manualVideo.controls && !!manualVideo.src");
  assert.ok(await evaluate("manualVideo.paused && !manualVideo.autoplay"));
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await navigate("robotics-animator");
  assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"), "Robotics Animator fits mobile viewport");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.project-media--grid')).gridTemplateColumns.split(' ').length"), 1, "Design grid stacks on mobile");
  await evaluate("document.querySelector('.project-media--row').scrollIntoView({block:'center',behavior:'instant'})");
  assert.ok(await evaluate("getComputedStyle(document.querySelector('.project-media--row')).flexDirection === 'column'"), "Video slots stack on mobile");
  await navigate("raytracing");
  await evaluate("window.openerButton=document.querySelector('.project-image-expand'); openerButton.scrollIntoView({block:'center',behavior:'instant'}); openerButton.focus({preventScroll:true})");
  const mobileBefore = await snapshot();
  await evaluate("openerButton.click()");
  await waitFor("!!document.querySelector('.project-image-viewer[open]')");
  assert.deepEqual(await snapshot(), mobileBefore, "No mobile shift on open");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.project-image-viewer img')).animationName"), "none");
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 4, y: 300, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 4, y: 300, button: "left", clickCount: 1 });
  await waitFor("!document.querySelector('.project-image-viewer')");
  assert.deepEqual(await snapshot(), mobileBefore, "No mobile shift on close");
  await send("Emulation.setEmulatedMedia", { features: [] });
  await evaluate("Object.defineProperty(navigator, 'connection', {configurable:true, value:{saveData:true}})");
  await navigate("flocking-model");
  await evaluate("window.savingVideo=document.querySelector('video'); savingVideo.scrollIntoView({block:'center',behavior:'instant'})");
  await waitFor("savingVideo.controls && !!savingVideo.src");
  assert.ok(await evaluate("savingVideo.paused && !savingVideo.autoplay"), "Data saving prevents autoplay");
  assert.deepEqual(errors, [], "No uncaught browser exceptions");
  console.log("Mobile/reduced-motion/data-saving checks passed: stable layout, manual video playback, no animation, and outside-click dismissal.");
  console.log(`Verification images: ${path.join(temporary, "before.png")} and ${path.join(temporary, "blurred.png")}`);
} finally {
  if (send && socket?.readyState === WebSocket.OPEN) {
    try { await send("Browser.close"); } catch { /* Chrome may close the connection before replying. */ }
  }
  socket?.close();
  chrome.kill();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
}
