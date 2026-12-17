# Isaac Yu — Portfolio

A responsive portfolio built with React 18, TypeScript, Tailwind CSS 4, and Vite.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).
`npm start` also runs the development server.

## Validation and production

- `npm run typecheck` checks all application and Vite configuration types.
- `npm run build` checks types and produces the production site in `build/`.
- `npm run preview` serves the production build locally after building.
- `npm run deploy` builds and publishes `build/` to the `gh-pages` branch.
  Deployment requires push access to the repository and GitHub Pages configured
  to serve that branch.
- `npm run media:prepare` preserves original image bytes and native resolution.
  Videos use stream-copy remuxing for fast-start playback: no resizing, lossy
  re-encoding, frame-rate changes, or audio removal. Posters use full-resolution
  lossless WebP. Preparation runs automatically before development and
  typechecking/builds, reusing content-hashed cached results.
- Generated files live in `public/optimized-media/` and `src/generated/`.
  Both directories are ignored by Git and recreated on a clean build. Keep the
  originals: both article thumbnails and the image viewer serve source-quality
  images, even on smaller screens. Old generated lossy derivatives are pruned;
  source originals are never modified.
- `npm run test:media` verifies original image bytes, unchanged video/audio
  stream hashes, lossless poster pixels, deferred video loading, and modal
  blur/scroll stability in headless Chrome.
  Set `BROWSER_PATH` if Chrome is not installed in a standard location.
- Pushing `master` does not run the `gh-pages` publishing command. Local fixes
  reach the live Pages site only after a new deployment.

Asset URLs are relative, allowing the production build to be served from either
a domain root or a GitHub Pages repository subdirectory. Media regression tests
use Node's built-in assertions and an isolated browser, without a test framework.

## Editing the portfolio

- `src/sections/header/Header.tsx`: the home "whiteboard" collage — a centred
  polaroid with the name as its caption, plus about, school, company-logo, and
  experience notes. Each item is a
  `BoardItem` placed with `x`/`y`/`rotate` in a 1440×900 board coordinate space;
  the board scales down to fit the window's width and height on desktop. Items can be dragged with a mouse or
  pen (positions reset on reload). At 960px and below the notes stack instead.
- `src/sections/experiences/data.ts`: work history, stored oldest first and
  displayed newest first. The green note shows one line per role as
  `shortPosition @ shortCompany` (falling back to `position`/`company`); the
  small blue note shows the logo of the last hovered role (the latest by default).
  `logoBackground` sets the tile colour behind transparent logos (Warp uses black).
- `src/sections/project/data.ts`: project slugs, descriptions, images, metadata,
  and source/demo links. Each card's caption is its `desc`, written as a short
  title-cased line that names the project (e.g. "Rendering 3D Models in C++").
  The grey line above it is the start year from `duration` plus the optional
  `type` (e.g. `2025 – Hack the North`). The full `duration` still appears on
  the project page.
  Cover sources use repository-relative `src/assets/projects/...` keys resolved
  by `src/media.ts` through the generated manifest.
- `src/sections/contact/links.ts`: email and social links shown in the footer.
- `src/types.ts`: shared experience and project models.
- `src/styles.css`: local fonts (including the handwritten Caveat), Tailwind
  theme colors, the dotted board background, and shared base styles.

Layout uses Tailwind utilities and component CSS files. Images and fonts are
bundled from `src/assets/` and `src/fonts/`; files in `public/` are copied directly
to the build. Design mocks live in `design-mocks/` (`design-mocks/whiteboard/`
for the current look).

## Writing project articles

Each project opens at a hash URL such as `#/projects/raytracing`. These URLs
support direct links and refreshes on GitHub Pages without a server rewrite.
Normal card clicks stay in the same tab; modified clicks still work as links.

- Write an article in `src/content/projects/<slug>.md`. The filename must match
  the project's `slug` in `src/sections/project/data.ts`. Articles are discovered
  automatically; no additional import is required.
- `src/content/projects/raytracing.md` is the first draft and an example of
  headings, paragraphs, lists, code, links, and images.
- Edit the project's optional `contributors`, `duration`, and
  `tools` fields in `src/sections/project/data.ts`. The array fields accept
  multiple values; `duration` is a string such as `"May–June 2024"`. Missing
  metadata is displayed as **To add**, not inferred from GitHub history.
- Put article images in `public/project-media/` and reference them with a
  root-relative-to-the-site path such as
  `![Description](./project-media/render.jpg)`. Local image paths are resolved
  against Vite's base URL so repository-subdirectory deployments work.
- In a `project-media` block, an `.mp4`/`.webm` `src` plays as a muted, looping
  video. Sources and posters attach near the viewport, and off-screen videos
  pause. Reduced-motion and data-saving preferences use controls instead of
  autoplay. Keep original media paths in articles; full-quality sources and
  fast-start video copies are selected automatically. Large downloads are an
  intentional tradeoff for retaining the highest available source quality.
  `"fit": "contain"` shows a small image or sprite whole instead of cropping it.
  `"layout": "row"` places items side by side at equal height (portrait by
  default, 16:9 with `"size": "wide"`), stacking on phones.
- A project without an article still has its cover, metadata, and source/demo
  link, with a short **Write-up coming soon** state below.
- Add optional resources with a project's `links` array. Each entry accepts
  `label`, `href`, and an optional `icon` (`github`, `video`, `notes`, or `link`).
  The main source/demo link is included automatically in the overview's Links column.

Article content is Markdown, not a browser editor or CMS. Raw HTML is not
rendered. Project pages use a short page-wide fade without a frame animation; cover
images stay inside the same horizontal margins as the portfolio.
The cover is about half the screen tall (50svh); the title, description, and
metadata always show in full below it (a long Tools list can run past the fold),
followed by the article. The cover, title, description, and metadata have a
small staggered upward fade, disabled for reduced motion. Article images fade in
when loaded.
Same-page section links do not fade the page, and the pinned navbar stays
separate from page transitions. Browser Back/Forward still restores scroll position.
The article image viewer preserves scrollbar space and scroll position, and
shows full-resolution originals over a blurred backdrop. Close with the
top-right button, Escape, or a click outside the image.
