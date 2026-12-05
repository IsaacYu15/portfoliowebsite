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

Asset URLs are relative, allowing the production build to be served from either
a domain root or a GitHub Pages repository subdirectory. No test framework or
test cases are included.

## Editing the portfolio

- `src/sections/header/Header.tsx`: introduction and headshot.
- `src/sections/experiences/data.ts`: work history, stored oldest first and
  displayed newest first without modifying the data.
- `src/sections/project/data.ts`: project slugs, descriptions, images, metadata,
  and source/demo links.
- `src/sections/contact/Contact.tsx`: email and social links.
- `src/types.ts`: shared experience and project models.
- `src/styles.css`: local fonts, Tailwind theme colors, and shared base styles.

Layout uses Tailwind utilities and component CSS files. Images and fonts are
bundled from `src/assets/` and `src/fonts/`; files in `public/` are copied directly
to the build.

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
- A project without an article still has its cover, metadata, and source/demo
  link, with a short **Write-up coming soon** state below.
- Add optional resources with a project's `links` array. Each entry accepts
  `label`, `href`, and an optional `icon` (`github`, `video`, `notes`, or `link`).
  The main source/demo link is included automatically in the overview's Links column.

Article content is Markdown, not a browser editor or CMS. Raw HTML is not
rendered. Project pages use a short page-wide fade without a frame animation; cover
images stay inside the same horizontal margins as the portfolio.
The cover, title, and metadata share a 100svh first screen; the article starts
below it. The cover, title, description, and metadata have a small staggered
upward fade, disabled for reduced motion. Article images fade in when loaded.
Same-page section links do not fade the page, and the pinned navbar stays
separate from page transitions. Browser Back/Forward still restores scroll position.
