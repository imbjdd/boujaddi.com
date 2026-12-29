# boujaddi.com

Salim Boujaddi's portfolio, built with TanStack Start, Three.js and plain CSS.

```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm build
```

## Where things live

- `src/content.ts`: links, projects, experience and talks.
- `src/articles.tsx`: articles. They feed the `/article/$slug` pages and `/feed.xml`.
- `src/routes/px/`: first-party proxy for Umami analytics, described on `/privacy`.
- `src/routes/index.tsx`: the page, one narrow column.
- `src/voxel/`: the 3D objects, drawn with Three.js, which loads after the text. `models.ts` describes the boxes, `tiles.ts` draws the project tiles, `world.ts` the landscape at the bottom. Night falls there with the scroll, through the `--night` CSS variable. Without WebGL the tiles show the project images; with reduced motion everything holds still.
- `src/sound.ts`: interface sounds, synthesised with Web Audio. Clicks pick a cue from the element (`data-sound` overrides it, `none` silences it); hovered elements tick at a pitch set in `hoverKinds`; `SoundToggle` mutes them.
- `public/photos/`: photos of Salim. The page uses `avatar.jpg`, cropped from `smile.webp`.
- `src/styles.css`: all styles.

## Deploying

The site runs on Cloudflare Workers (worker `boujaddi-com`, zone route `boujaddi.com/*`).

```bash
pnpm build
npx wrangler versions upload --preview-alias new-site   # preview URL, no traffic
npx wrangler deploy                                     # goes live on boujaddi.com
npx wrangler rollback                                   # back to the previous version
```
