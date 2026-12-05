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
- `src/sections/project/data.ts`: project descriptions, images, and links.
- `src/sections/contact/Contact.tsx`: email and social links.
- `src/types.ts`: shared experience and project models.
- `src/styles.css`: local fonts, Tailwind theme colors, and shared base styles.

Layout, responsive breakpoints, and interactive styles use Tailwind utilities
in the React components. Images and fonts are bundled from `src/assets/` and
`src/fonts/`; `public/icon.png` is copied directly to the build.
