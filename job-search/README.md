# Orbit — Local Job Search

A local-first job-search workspace. Upload your resume PDF, review the profile it fills in,
then search live LinkedIn Jobs through [Monid](https://monid.ai) and save the roles worth
returning to.

There is **no database**. The PDF is parsed in memory, the profile and saved jobs live in your
browser's `localStorage`, and your Monid key is written to `.env.local` on this machine.

## What it does

1. **Resume in.** Drop a text-based PDF. The local Node server extracts its text with
   `pdf-parse` and section-aware heuristics fill in your name, contact block, headline, skills,
   links, location and search intent.
2. **Profile out.** Every parsed field is editable. Add a target role, location and work mode;
   changes save to `localStorage` as you type.
3. **Real roles via Monid.** The server calls Monid → `litescrape` `/linkedin/jobs` (about
   $0.00015 per 10 listings) and renders the results as a sortable, filterable list with a
   detail panel. Job detail is fetched on demand from `/linkedin/job`.
4. **A shortlist.** Bookmark roles and find them under **Saved**, still entirely in this
   browser.

## Run locally

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:5173>. `npm run dev` starts one Node/Express server that serves both the
API and Vite in middleware mode, so there is no proxy and no second port.

This is a local-only app, so there is one server script. `npm run build` is optional and only
type-checks plus produces a static bundle; it is not needed to run the workspace.

## Configuring Monid

You need a Monid API key from <https://app.monid.ai/access/api-keys>. Configure it directly in `.env.local` (or in `server/config.ts` for local development) — the browser UI never shows, asks for, or manages API keys or external endpoints:

```bash
cp .env.example .env.local
# then edit .env.local
MONID_API_KEY=monid_live_...
```

The key is used only by the local server (`server/monid.ts`) and never returned to or configured in the browser.

The Monid CLI and skill are installed in this project:

```bash
monid --version
cat .opencode/skills/monid/SKILL.md
```

## How the pieces fit

```
src/                     React UI (Vite, React 19, Tailwind 4, strict TypeScript)
  App.tsx                Composition root wiring routes, hooks, and pages
  pages/                 Route pages: ProfilePage, JobsPage, SavedPage
  components/
    layout/              AppLayout, Header, SideMenu
    profile/             ResumeDropzone, BasicInfoSection, SearchPreferencesSection, SkillsSection, BackgroundLinksSection
    jobs/                JobBoard, JobSearchBar, ResultsToolbar, JobCard, JobDetailPanel, ResultsSkeleton
    ui/                  shadcn/ui primitives
  elements/              Atomic UI elements: PageHeader, FormField, CompanyMark, WorkModeBadge, StatusBanner, EmptyStateCard
  hooks/                 State hooks: useProfileState, useJobSearch, useSavedJobs, useJobDetail
  services/              HTTP client, JobGateway abstraction, StorageRepository persistence
  lib/                   Pure domain helpers (router, profile normalization, search filtering, formatting)
  types/                 Domain TypeScript contracts
server/                  Strict TypeScript local server (Node native TS execution)
  index.ts               Express app, Vite middleware, composition root
  config.ts              Env loading and server/Monid configuration
  routes.ts              Express API router and error handling
  monid.ts               Monid REST client, polling, normalization
  pdf.ts                 PDF binary text extraction wrapper
  resume.ts              PDF text heuristics
```

### Local server routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/status` | Whether server-side credentials are configured (never returns keys or external URLs) |
| `POST` | `/api/resume/parse` | Raw PDF body → prefilled profile |
| `POST` | `/api/jobs/search` | `{ query, location, remote, pages }` → normalized jobs |
| `POST` | `/api/jobs/detail` | `{ jobId }` → full LinkedIn listing |

Searches request 1–4 pages of 10 results, run the pages in parallel, and dedupe by `job_id`.
Async Monid runs (`202`) are polled until they reach a terminal state. Costs are read from the
run's `cost` field and totalled in the UI.

## Privacy and cost notes

- Resume PDFs are handled in memory by the local server; they are not written to disk or sent
  to a third party.
- Profile, search results and saved jobs are in `localStorage` on this device.
- Only the search query and page reach Monid/LinkedIn.
- A live search is pay-per-call. Start with one page, confirm the query, then widen it.
- Each run uses `maxCost: 0.01` as a guardrail.
- `.env.local` is gitignored. Do not commit it.

## Troubleshooting

- **"Monid API key is not configured"** — add `MONID_API_KEY` to `.env.local` (or configure it in `server/config.ts`) and restart `npm run dev`.
- **Wallet errors** — top up at <https://app.monid.ai/wallet>.
- **`EMPTY_PDF_TEXT`** — the PDF is a scan or image. Export a text-based PDF and try again.
- **No results** — broaden the role, drop the location, or switch the work arrangement.
