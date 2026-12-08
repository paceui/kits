# Threadline — Local Reddit Post Finder

A local-first Reddit research tool. Type a topic, choose a subreddit and time window, and
Threadline pulls public posts through [Monid](https://monid.ai/lp/free-social-api)'s free social
API. Save the threads worth returning to and re-run saved topics in one click.

There is **no database**. Saved posts and topics live in your browser's `localStorage`, and your
Monid key stays in `.env.local` on this machine.

## Why React + Vite (and a tiny local server)

The interface is a client-side React app, so it stays simple to run and works with browser
storage. A small Express server sits in front of Vite for two reasons:

- the Monid API key must never be shipped to the browser;
- the free Reddit endpoints need a server-side request anyway.

That is the whole backend. There is no database, no auth service, and no hosted state.

## What it does

1. **Search a topic.** Add an optional subreddit, then pick a sort (`relevance`, `hot`, `top`,
   `new`, or `most comments`) and a time window.
2. **Read the results.** Posts are ranked in a list with upvotes, comment counts, flair, and a
   short excerpt. Select one to see its body, stats, and a direct Reddit link.
3. **Load the discussion.** Comments are a separate free API call and only load when you press
   the button, so a search stays one call.
4. **Keep a shortlist.** Save threads and reusable topics. Both stay in this browser.
5. **Preview without a key.** A clearly labelled sample board demonstrates the full workflow with
   no network calls.

## Run locally

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:5174>. `npm run dev` starts one Node/Express server that serves both the
API and Vite in middleware mode, so there is no proxy and no second port.

For a production build:

```bash
npm run build
npm run start   # serves dist + the API from the same server
```

## Connecting Monid

Create a free key at <https://app.monid.ai/access/api-keys>, then add it to `.env.local`:

```bash
cp .env.example .env.local
# then edit .env.local
MONID_API_KEY=monid_live_...
```

Restart `npm run dev` and the app switches from the sample board to live search. The key is
loaded by the local server and never sent to the browser. To stop using it, remove the line and
restart.

The free social API currently allows **50 calls per hour** and **200 calls per day** across
Reddit, TikTok, and YouTube. Empty results do not count, and the daily limit resets at 00:00 UTC.

### Endpoints

The defaults are the free Reddit endpoints from the landing page:

| Action | Provider | Endpoint |
| --- | --- | --- |
| Search posts | `sft` | `/free/reddit/search` |
| Post detail | `sft` | `/free/reddit/post` |
| Comments | `sft` | `/free/reddit/comments` |

Before the first run, the server asks Monid's free `inspect` endpoint which parameter names the
search endpoint accepts, then maps Threadline's fields onto that schema. If inspect is
unavailable, it falls back to the common `query` / `subreddit` / `sort` / `timeframe` spelling.
You can override the provider and paths in `.env.local`:

```bash
REDDIT_PROVIDER=sft
REDDIT_SEARCH_ENDPOINT=/free/reddit/search
REDDIT_POST_ENDPOINT=/free/reddit/post
REDDIT_COMMENTS_ENDPOINT=/free/reddit/comments
```

Every run is capped at `maxCost: 0.01` by the local server as a guardrail.

## How the pieces fit

```text
src/                       React UI (Vite, React 19, Tailwind 4, shadcn/ui)
  App.tsx                  View state, search flow, saved posts/topics
  components/              Sidebar, topbar, find/saved/topics/settings views
  components/ui/           shadcn primitives with the Devkits tokens
  data/demoPosts.ts        Clearly labelled sample content
  lib/api.ts               Typed fetch wrapper for the local API
  lib/storage.ts           localStorage for saved posts, topics, last search
  lib/search.ts            Demo filtering and client-side sorting
  types/reddit.ts          Post, comment, search, account types
server/
  index.mjs                Express app, Vite middleware, local API routes
  monid.mjs                Monid client, schema-aware input mapping, normalizers
```

### Local API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/status` | Whether a key is configured |
| `POST` | `/api/reddit/search` | `{ topic, subreddit, sort, time }` → normalized posts |
| `POST` | `/api/reddit/post` | `{ url }` or `{ id }` → one post |
| `POST` | `/api/reddit/comments` | `{ url }` or `{ id }` → normalized comments |

## Privacy and cost notes

- Saved posts, saved topics, and the last search are in `localStorage` on this device.
- The Monid key is stored in `.env.local`, which is gitignored.
- Only the search topic, subreddit, sort, and time window reach Monid/Reddit.
- Preview mode makes no network calls. It is sample content, not live data.
- A live search is one call. Loading comments is a second call. The UI labels both.
- `.env.local` is gitignored. Do not commit it.

## Troubleshooting

- **"Monid is not connected yet" / `NOT_CONFIGURED`** — the local server does not see a key. Add
  `MONID_API_KEY` to `.env.local` and restart `npm run dev`.
- **Input validation errors** — the free endpoint may have changed its parameter names. Run
  `monid inspect --provider sft --endpoint /free/reddit/search` with a configured key to see the
  current schema, then adjust the aliases in `server/monid.mjs` or override the endpoint in
  `.env.local`.
- **No results** — broaden the topic, remove the subreddit, or widen the time window.
- **Quota errors** — the free tier resets hourly and daily. Switch to preview mode or wait for
  the reset.

## Design

The interface follows the shared [Devkits design skill](./skills/design-skill/SKILL.md): DM Sans,
Hugeicons, a 6px radius, no shadows, primary `#3B6FD9`, and tertiary `#85CED1` used as a
supporting accent.
