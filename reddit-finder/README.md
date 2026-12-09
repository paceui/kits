# Reddit Finder

Local-first Reddit search in Next.js. Search posts by topic, subreddit, sort, and time window via [Monid](https://kits.paceui.com/l/monid), and save threads or topics in `localStorage`.

## Run locally

```bash
npx gitpick https://github.com/paceui/kits/tree/main/reddit-finder
cd reddit-finder
npm install
npm run dev
```

Open <http://localhost:3000>.

For a production build:

```bash
npm run build
npm run start
```

## Connecting Monid

Create a free key at <https://app.monid.ai/access/api-keys> and add it to `.env.local`:

```bash
cp .env.example .env.local
# MONID_API_KEY=monid_live_...
```

Restart `npm run dev` to switch from the sample board to live search. The key stays server-side (`src/server/monid.ts`) and is never sent to the browser.

Optional overrides in `.env.local`:

```bash
REDDIT_PROVIDER=sft
REDDIT_SEARCH_ENDPOINT=/free/reddit/search
REDDIT_POST_ENDPOINT=/free/reddit/post
REDDIT_COMMENTS_ENDPOINT=/free/reddit/comments
```

## What it does

- **Topic & subreddit search**: Filter by relevance, hot, top, new, or most comments and time window.
- **On-demand comments**: Load post bodies and comment threads only when selected.
- **Local shortlist**: Save posts and reusable topics in `localStorage` with no database.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Find posts |
| `/saved` | Saved threads |
| `/topics` | Reusable searches |
| `/settings` | Search mode and local data |

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/status` | Server credential status |
| `POST` | `/api/reddit/search` | `{ topic, subreddit, sort, time }` → normalized posts |
| `POST` | `/api/reddit/post` | `{ url }` or `{ id }` → post detail |
| `POST` | `/api/reddit/comments` | `{ url }` or `{ id }` → normalized comments |

## Notes

- Sample preview mode makes no network calls.
- Free social API limits are 50 calls/hour and 200 calls/day; search runs cap `maxCost` at `0.01`.
