# Job Search

Local-first job search in Next.js. Parse a resume PDF, search live LinkedIn roles via [Monid](https://kits.paceui.com/l/monid), and save a shortlist in `localStorage`.

## Run locally

```bash
npx gitpick https://github.com/paceui/kits/tree/main/job-search
cd job-search
npm install
npm run dev
```

Open <http://localhost:3000>.

For a production build:

```bash
npm run build
npm run start
```

## Configuring Monid

Create a key at <https://app.monid.ai/access/api-keys> and add it to `.env.local`:

```bash
cp .env.example .env.local
# MONID_API_KEY=monid_live_...
```

The key stays server-side (`src/server/monid.ts`) and is never sent to the browser.

## What it does

- **Resume parsing**: Drop a text-based PDF to prefill skills, headline, links, and target roles (`POST /api/resume/parse`).
- **Live search**: Queries LinkedIn Jobs via Monid (`POST /api/jobs/search`) and loads full job details on demand (`POST /api/jobs/detail`).
- **Local storage**: Profile, search results, and saved roles stay in `localStorage` with no database.

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/status` | Server credential status |
| `POST` | `/api/resume/parse` | Raw PDF body → prefilled profile |
| `POST` | `/api/jobs/search` | `{ query, location, remote, pages }` → normalized jobs |
| `POST` | `/api/jobs/detail` | `{ jobId }` → full job listing |

## Notes

- Resume PDFs are parsed in memory and not stored on disk.
- Search runs use `maxCost: 0.01` as a guardrail.
- If `EMPTY_PDF_TEXT` appears, export a text-based PDF instead of a scanned image.
