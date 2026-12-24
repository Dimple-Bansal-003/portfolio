# Dimple Bansal — Portfolio

A 3D Formula-1 inspired Next.js portfolio built with Three.js (`F1DriftIntro`, `HorizonWorld3D`, and interactive 3D project models), Framer Motion, Tailwind CSS, a top-view F1 car custom scrollbar, and automatic live GitHub repository synchronization.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build Static Export (`out/`)

```bash
npm run build
```

## Edit Content Without Touching Components

All site content lives in `/data/*.json`:
- `data/site.json` — titles, hero copy, resume PDF path (`topBar.resumeUrl`), artwork paths
- `data/profile.json` — bio, mindset pillars, education, skills, contact links
- `data/timeline.json` — academic progression entries
- `data/projects.json` — featured project case studies & architecture pipelines
- `data/credentials.json` — JPMorgan Forage, McKinsey Forward, OCI, Kaggle
- `data/github-sync.json` — static fallback refreshed automatically via `npm run sync:github`

### Add Your Resume PDF
1. Place your PDF at `public/resume.pdf`.
2. In `data/site.json`, set `"resumeUrl": "/resume.pdf"`.

### Automatic GitHub Updates & Vercel Auto-Deploy
- **Instant Live Sync**: `lib/github-client.ts` queries GitHub's public API for `Dimple-Bansal-003` (cached for 5 minutes with a manual **Refresh** button), automatically surfacing newly pushed public repositories in both **Featured Systems** and **Latest on GitHub** while filtering out private/excluded repositories.
- **Scheduled CI Sync**: `.github/workflows/sync-github.yml` runs every 6 hours (`workflow_dispatch` also supported) to refresh `data/github-sync.json` and commit updates cleanly, triggering automatic Vercel rebuilds when connected to Vercel.
