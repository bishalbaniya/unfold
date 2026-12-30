# UNFOLD. — Bishal Baniya

An interactive paper portfolio built with Next.js, TypeScript, Tailwind CSS, Motion and CSS 3D transforms. The app is self-contained: it needs no backend, database, external font service or API key.

## Development

Use Bun as both package manager and runtime. Tested with Bun 1.3.14. Run all commands from `/home/iambishal/Programming/unfold` or the root of a copy of this project.

```sh
bun install --frozen-lockfile
bun --bun run dev
```

Open http://localhost:3000. To use a different port, append `--port 3040`. Keep `bun.lock` under version control. Use `bun add <package>` for runtime dependencies and `bun add -d <package>` for development dependencies.

## Production and verification

Stop the development server before building. Optionally set `SITE_URL` to the public origin for the sitemap, especially behind a reverse proxy.

```sh
bun --bun run check
bun --bun run build
bun --bun run start
```

With the server running, use another terminal for the Chromium suite:

```sh
bun --bun run test:browser
```

The suite uses an installed Chromium, not a bundled binary. Override the defaults as needed:

```sh
CHROMIUM=/usr/bin/chromium TEST_URL=http://localhost:3040 bun --bun run test:browser
```

It checks all 21 sheets, seams and content bounds, individual folds and the project archive, interrupted sequences, history, Overview, inert exits, mobile layouts, touch input and reduced motion.

## Reading the publication

- Select an edge or drag outward. Use **Index** to open any section. Drag the canvas or scroll to pan; use pinch, Ctrl + wheel, or the zoom controls to change scale.
- Use arrows to navigate, Enter to activate a focused control, and Backspace to fold the current page and return to its parent. Escape closes the Index or exits Overview, and also folds the current page while browsing. Use `+` / `-` to zoom, Space to toggle Overview, and `R` to fold back to the cover.
- On phones, open a fold from the strip beneath the page and scroll vertically. Overview opens the section index.
- **Take a Copy** is available from any page. Print or save as PDF using A4, with browser headers and footers disabled. The print stylesheet creates three pages for the current project list regardless of canvas position.

## Content and structure

- `data/profile.ts`: profile, experience and technical index. Set linkedin to a full profile URL when available. Empty social profiles appear as inactive placeholders on screen.
- `data/projects.ts`: Append entries with a unique id, title, stack, summary, solution and repos. Each repo pairs a label with a repository name under bishalbaniya. The first three entries appear on Work. View more opens the next three records beneath the first featured project, keeping a full page of open space beside Contact. Each project gets a dedicated case study at its own URL. Use lowercase, non-numeric URL slugs.
- `data/geometry.ts`: parents, directions, positions, section numbers and paths. Place a parent before its children. The cover lives at `/` and each sheet at `/<id>`. The hierarchy in the sheet header is independent of its URL.
- `components/usePublication.ts` coordinates hinge progress. `PaperPanel.tsx` owns visibility and focusability; `Fold.tsx` paints the moving paper. `useViewport.ts` controls the camera.
- `components/Edition.tsx` and `styles/print.css` define the printable edition.
