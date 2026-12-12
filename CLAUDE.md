# Project Showtime — CLAUDE.md

Personal motion design portfolio for Marlon Mosadi. An immersive digital exhibition, not a template.
**Core philosophy: Motion is the medium. Expression is the identity.** The work is always the focal point.

## Operating rules (non-negotiable)

- **Never deploy without explicit approval.** No `vercel --prod`, no pushing to a production branch, unasked.
- **Never touch MXR World** (`../MXR World`, its repo or its Vercel project). This is a separate repo (`project-showtime`) and a separate Vercel project.
- **Do not change the design system** (tokens in `app/globals.css` `@theme`, `lib/motion.ts`, shared components) without explicit approval.
- **Do not redesign existing components when adding content.** Content changes = JSON + media only.
- **Do not delete existing projects or media.** To hide a project, set `"draft": true`.
- **No new dependencies** without a clear reason. No database, auth, CMS or backend in v1.
- Build in phases (see bottom). Before a phase: explain the approach. After: test, report done / outstanding / next.

## Stack

Next.js 16 (App Router, Turbopack, all routes static) · React 19 · TypeScript (strict) · Tailwind CSS 4 (CSS-first `@theme`) · GSAP 3 (incl. ScrollTrigger) · GitHub · Vercel.
Next 16 notes: `params` is a Promise (`PageProps<"/route/[x]">` helper, run `npx next typegen` after adding routes); `next lint` is gone, so use ESLint CLI; `images.qualities` is restricted to `[60, 75, 90]`.

## Commands

| Command | What |
|---|---|
| `npm run dev` | Dev server (localhost:3000) |
| `npm run validate` | Validate all project JSON and check every referenced asset exists |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (next core-web-vitals + typescript) |
| `npm run check` | validate + typecheck + lint: **run before every commit** |
| `npm run build` | Production build (also fails on invalid content) |
| `npm run start` | Serve the production build |

`.claude/launch.json` defines `dev` (port 3100) and `prod` (port 3101) preview servers.

## Architecture

```
app/                     Routes (App Router). All statically generated.
  layout.tsx             Fonts, metadata, header/footer, skip link
  globals.css            DESIGN TOKENS (@theme) + base + shared utilities
  page.tsx               /            homepage (identity → showreel → intro → featured → archive → about → contact)
  work/page.tsx          /work        archive
  projects/[slug]/       /projects/x  generated from content/projects/*.json (dynamicParams = false → unknown slug 404s)
  about/ contact/        /about /contact
  sitemap.ts robots.ts not-found.tsx
  opengraph-image.tsx    Art-directed share card (next/og); twitter-image re-exports it; icon / apple-icon: M monogram
components/
  layout/                SiteHeader (links baseline + SiteIndex), SiteIndex (<dialog> overlay: pages + all projects, hover loops), SiteFooter, ContactLinks, CopyEmail
  home/                  HomeHero (identity → reel → curtain sequence), FeaturedProjects
  media/                 Media (single entry point), LazyVideo, EmbedPlayer, ShowreelPlayer + ShowreelControls
  project/               ProjectCard, CardMedia (thumb + hover preview), ProjectGallery (auto layout from aspect ratios), NextProject
  work/                  WorkArchive (filter ?category=, grid/index views), CategoryFilter
  type/                  Heading, Meta, SplitText (server-rendered char/word split)
  motion/                Reveal, SplitReveal (masked type reveal), ClipReveal (media wipe), PageTransition (client navigations only)
content/
  site.ts                All site-wide copy, nav, contact, showreel config
  projects/<slug>.json   One file per project
lib/
  content/types.ts       Content model + CATEGORIES (pure, safe in client components)
  content/schema.ts      Dependency-free validator
  content/load.ts        Reads + validates JSON, checks assets exist (Node fs)
  projects.ts            Server-only query API: getAllProjects, getProject, getFeaturedProjects, …
  motion.ts              GSAP motion tokens (mirror CSS tokens)
  useGsap.ts             Scoped GSAP hook (gsap.context + auto revert)
  seo.ts                 pageMeta(): canonical + Open Graph + X card for every page (use it in each page's metadata)
  og.ts, og-monogram.tsx Brand colours, fonts and monogram for next/og images (fonts in assets/og/, Latin subsets)
scripts/validate-content.ts
scripts/media.sh         ffmpeg presets for web exports (film / loop / mobile / still / composite / info)
public/media/            Web-ready media ONLY (see Media requirements)
```

- `lib/projects.ts` uses `fs`: import it only from Server Components / `generate*` functions. Client components import from `lib/content/types.ts`.
- Invalid content throws during dev/build with a per-file list of problems.
- **Security headers** live in `next.config.ts` (CSP in production only). Adding a new embed provider, an external image/font host or analytics means adding its origin to the CSP there, or it is blocked.
- **/work?category=** paints already filtered: an inline script in WorkArchive marks `<html data-work-filter>` before paint and generated CSS hides other categories (keeps the route static, no layout shift). Cards carry `data-card-category`.
- Homepage sequence (desktop, motion allowed): 300svh hero with sticky stage; reel opens from a framed window (`clip-path`) to full-bleed, then the following content (one `-mt-[100svh]` curtain layer) slides over it while the reel recedes and its sound fades. Mobile/reduced motion: stacked, no scrubbing. Featured panels cycle three editorial layouts (`LAYOUTS` in FeaturedProjects).
- Ordering: `order` (ascending, unique) drives homepage and archive. `featured: true` puts a project into the homepage Featured section.

## Design system

**Palette** (Tailwind classes `bg-carbon`, `text-bone`, …): Carbon `#101010` (background) · Bone `#EAE8E2` (text) · Concrete `#808080` (secondary/meta, 4.8:1 on Carbon: keep ≥ 4.5:1) · **Signal `#D7FF00` (accent: sparingly: focus, selection, a single highlight per view)**. Derived: `line`, `line-strong` (hairlines), `surface` (media placeholders). Default Tailwind colours are removed on purpose.

**Type**: Archivo (variable, with `wdth` axis) for expressive display + body; JetBrains Mono for metadata.
- Scale tokens: `text-meta` · `text-small` · `text-body` · `text-lead` · `text-statement` (intro/statements) · `text-heading` · `text-display` · `text-mega` (fluid `clamp`).
- Utilities: `display-type` (800, expanded width), `condensed-type`, `meta` (mono, uppercase, tracked), `hit-area` (invisible ≥24px tap area for small standalone controls such as one-line meta links; nothing moves).
- Components: `<Heading size="mega|display|heading|lead" as="h1…">`, `<Meta as tone>`. Pick `size` for look, `as` for outline.

**Layout**: `wrap` (gutter padding, max 120rem) · `grid-editorial` (4 / 8 / 12 cols at mobile / md / lg) · spacing tokens `gutter`, `section`, `header` (e.g. `py-(--spacing-section)`).

**Breakpoints**: `sm 40rem` · `md 48rem` (tablet) · `lg 64rem` (desktop) · `xl 80rem` · `2xl 96rem` · `3xl 120rem`.

**Motion tokens**: CSS `--ease-out-expo` / `--ease-in-out-quart` / `--ease-out-quart`, `--duration-fast|base|slow|cinematic` (200/450/900/1400ms). GSAP mirror in `lib/motion.ts` (`ease.out = "expo.out"` etc.).

**Avoid**: generic templates, corporate agency look, gradients/glassmorphism, stock imagery, gratuitous 3D, custom-cursor gimmicks, decoration without purpose, loading screens.

## Component conventions

- Server Components by default; `"use client"` only where interaction/animation needs it (keep client islands small).
- One component per file, PascalCase, named exports. Props typed inline. No duplicated variants: extend with props.
- All copy comes from `content/`, never hard-coded in components (except UI micro-labels).
- Media always goes through `<Media>` (or `next/image` with explicit width/height or `fill` + sized parent), so there is never layout shift.
- **Motion start-states**: an inline script adds `.js` to `<html>` before paint. Pre-hydration hidden states are CSS under `.js` + `prefers-reduced-motion: no-preference` (e.g. `[data-split-pending]`, `.hero-reel`), with a CSS fallback so content never stays hidden if JS fails. **Remove such CSS state before GSAP reads transforms** (GSAP otherwise absorbs the CSS offset as a permanent `y`), and prefer `fromTo` with explicit values.
- Responsive/reduced-motion GSAP branches use `gsap.matchMedia()` inside `useGsap` and return `() => mm.revert()`. `useGsap` refreshes ScrollTrigger once web fonts load.
- **GSAP**: only inside `useGsap(scopeRef, ({ reduced }) => …)`. If `reduced`, skip or jump to end state. Content must be visible without JS (animate *from* hidden at runtime, never ship hidden CSS). Use CSS transitions for simple hovers.
- **A11y**: semantic landmarks, one `h1` per page, `aria-current` on nav, visible `:focus-visible` (Signal outline), external links announce "opens in a new tab", every video has `alt`, every embed has `title`, keyboard reachable controls.

## Adding a project (workflow)

1. **Inspect supplied media** in `media-source/` (git-ignored intake: `showreel/`, `work/<project>/`, optional `notes.txt` per project; see `media-source/README.txt`). Check format, resolution, duration, size, aspect ratio with `ffprobe`. Masters never leave `media-source/`. Missing facts (title, client, year, role, public OK?) → draft and ask; never invent credits or clients.
2. **Create the folder** `public/media/projects/<slug>/` (slug = lowercase-kebab-case).
3. **Prepare web assets** with `scripts/media.sh` (see Media requirements): `film` (with sound), `loop` (silent preview), `mobile` (phone variant for `mobileSrc`: long edge 960, keeps sound), `still` (poster/thumb), `composite` (several portrait clips side by side on a 16:9 Carbon canvas: the thumbnail/preview for vertical-only sets). Gallery layout needs no code: landscape items get a full row, portrait/square items share balanced rows.
4. **Create** `content/projects/<slug>.json` (copy an existing one). Required: `slug` (= filename), `title`, `category` (`motion-design | commercial | music | experiments`), `year`, `summary` (≤200 chars), `description[]`, `role[]`, `featured`, `order` (unique), `thumbnail` (image), `hero` (image|video|embed). Optional: `client`, `credits[]`, `preview` (video), `gallery[]`, `tags[]`, `links[]`, `draft`. Every media item needs real `width`/`height`.
5. **Validate**: `npm run validate`, then `npm run check`.
6. **Test the route**: `npm run build`, then open `/projects/<slug>` (desktop + mobile), check media loads and plays/pauses.
7. **Verify integration**: appears in `/work` (and homepage if `featured`), correct order, sitemap entry.
8. **Report** files added/changed and anything outstanding. Don't touch components.

Media types: `image {src, alt, width, height}` · `video {src, mobileSrc?, poster, alt, width, height, mode?: "loop"|"film"}` · `embed {provider, url, poster, title, width, height}`. `src` = `/media/...` (local) or `https://...` (external hosting; for remote *images* add the host to `remoteImageHosts` in `next.config.ts`).

## Media requirements

- **Never commit masters** (ProRes/MOV/MXF, AE/PR projects, PSD). `.gitignore` blocks them; keep originals in `media-source/` (git-ignored) or external storage.
- **Video (loops/previews)**: H.264 MP4, no audio track, `+faststart`. Desktop ~1080p ≤ 4–6 Mbps. Previews ≤ 10 s, aim < 3 MB. Showreel 1080p, aim < 15 MB, or external hosting.
- **Phones**: any autoplaying loop over ~700 KB gets a `mobileSrc` made with `scripts/media.sh mobile` (≤ 960px, ~0.3–1.3 MB). The showreel uses `showreel-540.mp4` on phones. `LazyVideo` attaches the hero source after page load (poster paints first), buffers ahead only for the above-the-fold autoplaying video, and under reduced motion or data saver / 2G shows the poster with nothing preloaded until play.
  `ffmpeg -i in.mov -an -c:v libx264 -crf 23 -preset slow -vf "scale=-2:1080" -pix_fmt yuv420p -movflags +faststart out-1080.mp4`
- **Films with sound / long pieces**: external hosting (Vimeo/Mux/Cloudflare/Bunny) via `embed` or https `video.src`.
- **Testing video locally**: put generated clips in `public/media/**/_test-*` (git-ignored). `npm run validate` fails if `content/site.ts` points at `_test-*` media.
- **Posters**: every video has one (JPG/WebP, same aspect, ≤ 300 KB). They are the LCP element and the reduced-motion fallback.
- **Caching**: `/media/*` is cached 1 day (+7 days stale-while-revalidate), so a file replaced under the same name updates within a day. For an instant change, use a new filename (e.g. `thumb-v2.jpg`).
- **Images**: source ≤ 2560px long edge, JPG/WebP/PNG; `next/image` serves AVIF/WebP + srcset. Keep any single file < 1 MB.
- Any single file > ~20 MB should not be in git: host it externally.
- Current SVG files in `public/media/placeholder` and `public/media/projects/*` are **development placeholders** (tagged `"placeholder"` in JSON), replaced in Phase 6.

## Performance requirements

- Static generation for every route. No client-side data fetching.
- Only the above-the-fold media is `priority`; everything else lazy (`LazyVideo` attaches `src` near viewport, pauses off-screen/hidden tab).
- No layout shift: width/height or aspect-ratio on all media; fonts via `next/font` (self-hosted, `swap`).
- Keep client JS small: GSAP only in components that animate; no animation libraries beyond GSAP.
- Targets: Lighthouse mobile Performance ≥ 90, CLS < 0.05, LCP < 2.5 s on 4G; Accessibility ≥ 95.
- Respect `prefers-reduced-motion` (global CSS + `useGsap` `reduced` flag + no video autoplay).

## Deployment

- Repo: **https://github.com/mxr011/project-showtime** (public). Vercel: separate project **`project-showtime`** in the **MXR World** team (imported via the dashboard), Next.js preset, default build (`next build`).
- Production URL: **https://marlon-mosadi.vercel.app** (canonical, set as `PRODUCTION_URL` in `content/site.ts`; update both when the domain changes). `project-showtime-two.vercel.app` still resolves as a secondary alias. Preview deployments sit behind Vercel Authentication (team default).
- Env: `NEXT_PUBLIC_SITE_URL` (optional override). Otherwise production uses `PRODUCTION_URL`, previews their own `VERCEL_URL`.
- **`main` = production.** Vercel deploys every push to `main` to production automatically, so:
  - **Never commit or push directly to `main`.** All work happens on branches (`phase-2/...`, `content/<slug>`, `fix/...`).
  - Flow: branch → `npm run check && npm run build` → push branch → Vercel **preview** deployment → review → **merge to `main` only with explicit approval** (that merge *is* the production deploy).
- The Vercel MCP connector can read the team but gets 403 on project creation; project-level setup is done by Marlon in the dashboard.
- Never link, modify or redeploy the MXR World project.

## Phases

1. Repository setup, architecture, design system: **done**
2. Homepage + cinematic showreel: **done** (awaiting real reel file)
3. Project archive + dynamic project pages (CategoryFilter, ProjectGallery, reveals, previews on hover): **done** (real footage in, facts awaiting confirmation: projects tagged `review-pending`)
4. About, contact, navigation (experimental nav layer over accessible baseline): **done** (email, socials, location, availability awaiting Marlon; empty values are hidden)
5. Animation, responsiveness, performance refinement (page transitions, Lighthouse pass): **done** (PageTransition via app/template.tsx; films preload metadata only; posters via image optimiser)
6. Content population + deployment (approval required)
