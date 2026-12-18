This is a [Next.js](https://nextjs.org) portfolio website.

## Getting Started

Install dependencies and run the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Environment variables (Google Drive content)

Essays, poems, and quotes are sourced from Google Drive and are **server-rendered** (for SEO/GEO). The Drive credentials must be configured in **every environment that can build or server-render/regenerate** the app:

- Local development (`.env.local`)
- CI/build environment
- Production runtime
- Preview deployments (if they render these pages)
- Any ISR/revalidation runtime

Required variables (see `env.local.template`):

```bash
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=            # private key with escaped \n newlines
GOOGLE_DRIVE_FOLDER_ID=        # folder containing the "QUOTES" Google Doc
GOOGLE_DRIVE_POEMS_FILEID=     # Google Doc ID for poems
GOOGLE_DRIVE_ESSAYS_FOLDER_ID= # folder containing essay Google Docs
RESEND_API_KEY=                # contact form email delivery
```

The app validates required Drive env vars early and fails with a clear error when they are missing. It does **not** silently fall back to empty content.

## Content loading/caching behavior

- `lib/portfolio-data.ts` is the single shared portfolio content loader.
- It uses React `cache()` for per-request deduplication and Next.js `unstable_cache()` for cross-request data caching/revalidation (with tags).
- On Drive/API failures, it falls back to the committed snapshot `lib/portfolio-snapshot.json` to avoid publishing empty content.
- If Drive is unavailable and no valid snapshot exists, the load fails intentionally (no empty successful pages).

Refresh the snapshot when content changes (with env vars configured):

```bash
pnpm run portfolio:snapshot
```

## Build / lint

```bash
pnpm lint
pnpm build
```
