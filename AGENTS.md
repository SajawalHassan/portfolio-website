# AGENTS.md

## Project
- Personal portfolio ("Sajawal's Den") — Next.js 16.3.1 App Router (Turbopack), React 19, TypeScript strict, Tailwind CSS v4 (`app/globals.css`), Framer Motion, Zustand, React Markdown, Zod.
- Package manager: `pnpm` only (`pnpm-lock.yaml`). Path alias: `@/* -> ./*` (no `src/`).

## Commands
- `pnpm dev` — local dev
- `pnpm lint` — ESLint (repo has pre-existing unrelated lint issues; avoid regressions in touched files)
- `pnpm build` — production build / route-config/type/static-generation check
- `pnpm start` — serve build
- `pnpm run portfolio:snapshot` — refresh committed Drive snapshot (`scripts/refresh-portfolio-snapshot.mjs`, loads `.env.local` when present)

## Do not
- Do not fetch Google Drive directly from pages/components/routes; use `lib/portfolio-data.ts` (`getPortfolioContent()`) only.
- Do not “fix” missing Drive config/failures by returning empty essays/poems/quotes. Env/config errors must fail clearly; content-source failures must use snapshot or fail (never publish empty content).
- Do not mix caching semantics casually: React `cache()` = per-request dedupe; `unstable_cache()` = cross-request data cache (`revalidate: 3600`, tag `portfolio`); route `export const revalidate = 3600` is a literal segment config kept aligned with data cache.
- Do not reintroduce client-side portfolio fetching into Zustand/root providers for essays/poems/quotes.

## Env (server-side Drive content)
- Template: `env.local.template`; local secrets: `.env.local` (gitignored). Required (validated early by `lib/env.server.ts`):
  - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
  - `GOOGLE_PRIVATE_KEY` (escaped `\n` ok)
  - `GOOGLE_DRIVE_FOLDER_ID` (folder containing `QUOTES` Google Doc)
  - `GOOGLE_DRIVE_ESSAYS_FOLDER_ID`
  - `GOOGLE_DRIVE_POEMS_FILEID`
- Must be configured in every env that builds or server-renders/regenerates (local, CI, prod, preview, ISR/revalidation runtime). `RESEND_API_KEY` is used by `app/api/send-email/route.ts`.

## Architecture
- `app/` routes/layouts/metadata/handlers (`app/api/portfolio/route.ts`, `app/sitemap.ts`, `app/robots.ts`).
- `components/` UI + page containers; `components/ui/` primitives. `lib/` server/content/helpers. `store/` Zustand. `hooks/` client hooks. `public/assets/` static media. `scripts/` maintenance.

## Content/SEO-GEO flow (critical)
- Source of truth: `lib/portfolio-data.ts#getPortfolioContent()`.
- Flow: `lib/env.server.ts` validates env -> `lib/google-drive.ts` lists/exports Google Docs (throws contextual errors) -> `lib/portfolio-data.ts` parses (`parsePosts`, `parsePoemsMarkdown`, quote normalization), rejects accidental empty payloads, caches result.
- Failure behavior: Drive unavailable => fall back to committed `lib/portfolio-snapshot.json` with loud error log; if no valid snapshot, throw. Never silently serve empty portfolio content.
- Essays/poems/quotes must be server-rendered into initial HTML (SEO/GEO). Gibberish pages are async server components that pass content props to `"use client"` containers (animation/search/modal only).
- Essay detail (`app/pretentious-gibberish/essays/[slug]/page.tsx`): `generateStaticParams()`, server slug lookup (`convertTextToUrl`/`convertUrlToText`), `notFound()` when missing, real `generateMetadata()` (title/excerpt/canonical/OG/Twitter), rendered body HTML, BlogPosting JSON-LD.
- `app/sitemap.ts` and `app/api/portfolio/route.ts` must use shared loader.

## UI/state conventions
- Internal animated nav uses `components/ui/custom-link.tsx` + `store/store.ts` (`useEverythingState`: `doExitAnim`, `transitionLink`, `showInitAnim`) + `components/page-transition.tsx`; don’t swap to plain `next/link` for those flows blindly.
- `store/modal-store.ts` is separate (`quotes|poems|projects`). Modals mounted via `components/modals/modals-provider.tsx`.
- Templates reset exit animation and gate init animation (`app/template.tsx`, computers/pretentious-gibberish templates).

## Styling/content conventions
- Brand tokens: `bg` `#e5e0d4`, subtext `#5b564c`, accent `#dab56a`; fonts Inter (body), Francois One (display), Caveat (handwritten), Lora (reading). Preserve notebook/paper aesthetic.
- Layout: use `max-width-stuff` as the default responsive content container (centered; stepped max-widths 500/600/800/1150, full-width at `xl`, 1800px at `>=1700px`) for page/section wrappers instead of ad-hoc `max-w-*` + `mx-auto`. Reuse other utilities/primitives (`btn-translate-hover`, `text-transition-translate`, `poem-container`, float anims, `components/ui/*`).
- Keep slug logic consistent across links, sitemap, params, and lookup. Normalize CRLF/CR in parsing; use `getSubtext()` for excerpts.

## Verification checklist
- After content/route/data changes: `pnpm build` passes; confirm generated HTML contains real content/metadata (e.g. `.next/server/app/...`) and essay routes prerender.
- If Drive content/shape changes: update parser/types/snapshot consumers; refresh and commit `lib/portfolio-snapshot.json` with `pnpm run portfolio:snapshot` when appropriate.
- Do not commit secrets (`.env.local`).
