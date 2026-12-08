import type { RedditPost } from '@/types/reddit'

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString()
}

function post(partial: Omit<RedditPost, 'source' | 'url' | 'permalink'> & {
  path: string
  externalUrl?: string
}): RedditPost {
  const { path, externalUrl, ...rest } = partial
  const permalink = `https://www.reddit.com${path}`
  return {
    ...rest,
    url: externalUrl || permalink,
    permalink,
    source: 'sample',
  }
}

/**
 * Sample posts used in preview mode. They are written to demonstrate the
 * workflow and are never presented as live Reddit data.
 */
export const demoPosts: RedditPost[] = [
  post({
    id: 'demo-local-reddit-reader',
    title: 'I built a local-first Reddit reader because the API pricing broke my workflow',
    subreddit: 'r/SideProject',
    author: 'quiet_builder',
    score: 842,
    commentCount: 136,
    selfText:
      "I read Reddit for customer research, not doomscrolling. When the API changes made my old dashboard too expensive, I rebuilt the whole thing as a local app: a topic box, a time window, and a shortlist of threads I actually want to revisit.\n\nEverything stays on my laptop. The only network call is the search itself. It has been surprisingly freeing to stop maintaining a database for something I open twice a day.\n\nHappy to share what I learned about ranking posts by discussion quality instead of raw upvotes.",
    createdAt: hoursAgo(3),
    flair: 'Show and tell',
    upvoteRatio: 0.96,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/SideProject/comments/demo1/local_first_reddit_reader/',
  }),
  post({
    id: 'demo-claude-reddit',
    title: 'Claude Code is great until you need it to read Reddit',
    subreddit: 'r/ClaudeAI',
    author: 'tokenmaxxer',
    score: 1247,
    commentCount: 218,
    selfText:
      "I keep hitting the same wall: the agent can write the scraper, but Reddit blocks the request. I tried a few hosted APIs, then settled on a small gateway that returns clean JSON. The interesting part is not the scraping. It is deciding which threads are worth reading.\n\nWhat are you using for topic discovery right now?",
    createdAt: hoursAgo(7),
    flair: 'Discussion',
    upvoteRatio: 0.94,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/ClaudeAI/comments/demo2/claude_code_reddit/',
  }),
  post({
    id: 'demo-local-stack',
    title: "What's your stack for local-first AI apps in 2026?",
    subreddit: 'r/LocalLLaMA',
    author: 'offline_ollama',
    score: 634,
    commentCount: 91,
    selfText:
      "I am starting a new project and want the boring, reliable version: Vite + React, a tiny local server for secrets, SQLite or IndexedDB for state, and an optional cloud path for people who want it.\n\nCurious what has actually held up for you after six months, not just what looked good in a demo.",
    createdAt: hoursAgo(13),
    flair: 'Discussion',
    upvoteRatio: 0.91,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/LocalLLaMA/comments/demo3/local_first_stack/',
  }),
  post({
    id: 'demo-topic-monitor',
    title: 'Show r/webdev: I made a topic monitor that only runs on my laptop',
    subreddit: 'r/webdev',
    author: 'paperplane_dev',
    score: 389,
    commentCount: 64,
    selfText:
      "It watches a handful of topics across Reddit and shows me the threads with the most replies. No accounts, no email digests, no SaaS dashboard. The whole thing is one Vite app and a 200-line server.\n\nThe part I am most pleased with is the empty state. It suggests topics instead of pretending there is data.",
    createdAt: hoursAgo(20),
    flair: 'Showoff Saturday',
    upvoteRatio: 0.93,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/webdev/comments/demo4/topic_monitor/',
  }),
  post({
    id: 'demo-free-social-apis',
    title: 'The free social APIs are quietly getting good',
    subreddit: 'r/indiehackers',
    author: 'margin_call',
    score: 512,
    commentCount: 77,
    selfText:
      "A year ago I would not have believed you could search Reddit, TikTok, and YouTube from one key without a sales call. The free tiers are small, but they are enough to validate an idea before you pay for anything.\n\nMy rule: cache everything you can, and treat every live call like it costs a dollar even when it costs zero.",
    createdAt: hoursAgo(28),
    flair: 'Discussion',
    upvoteRatio: 0.89,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/indiehackers/comments/demo5/free_social_apis/',
  }),
  post({
    id: 'demo-api-keys-browser',
    title: 'How do you keep API keys out of the browser?',
    subreddit: 'r/webdev',
    author: 'strict_cors',
    score: 276,
    commentCount: 52,
    selfText:
      "I see a lot of local-first demos that put a provider key in localStorage. It is convenient, but it makes the browser the trust boundary. For a desktop-ish tool, a tiny local server feels like the right compromise: the key lives in a file, the UI talks to localhost, and the app still runs on one machine.\n\nHas anyone found a cleaner pattern?",
    createdAt: hoursAgo(35),
    flair: 'Discussion',
    upvoteRatio: 0.92,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/webdev/comments/demo6/api_keys_browser/',
  }),
  post({
    id: 'demo-json-files',
    title: 'I replaced my SaaS dashboard with a folder of JSON files',
    subreddit: 'r/selfhosted',
    author: 'flatfile_fan',
    score: 921,
    commentCount: 143,
    selfText:
      "Not a product, just a workflow. Every morning a script writes one JSON file per topic. I open the folder, skim the titles, and delete the file when I am done. It is searchable, portable, and impossible to lock me out of.\n\nThe surprising part: I read more of the content now because there is no dashboard to fiddle with.",
    createdAt: hoursAgo(44),
    flair: 'Setup',
    upvoteRatio: 0.95,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/selfhosted/comments/demo7/json_files/',
  }),
  post({
    id: 'demo-reddit-search-broken',
    title: "Reddit search is broken. Here's how I work around it.",
    subreddit: 'r/DataHoarder',
    author: 'query_queen',
    score: 455,
    commentCount: 88,
    selfText:
      "The native search is fine for exact phrases and bad for discovery. I get better results by searching a topic across a time window, then sorting by comments instead of score. A thread with 200 replies usually has more signal than a screenshot with 5k upvotes.\n\nI also keep a list of subreddits that consistently produce good answers for my niche.",
    createdAt: hoursAgo(52),
    flair: 'Guide',
    upvoteRatio: 0.9,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/DataHoarder/comments/demo8/reddit_search_workaround/',
  }),
  post({
    id: 'demo-customer-research',
    title: 'Customer research on Reddit: what actually works?',
    subreddit: 'r/startups',
    author: 'first_ten_users',
    score: 318,
    commentCount: 61,
    selfText:
      "I am trying to find the language people use before they know my product exists. Reading old threads has been more useful than sending surveys. The hard part is finding the right threads without spending all day in search.\n\nIf you have a repeatable process, I would love to hear it.",
    createdAt: hoursAgo(61),
    flair: 'Question',
    upvoteRatio: 0.88,
    isSelf: true,
    over18: false,
    thumbnail: null,
    domain: null,
    path: '/r/startups/comments/demo9/customer_research_reddit/',
  }),
]

export const demoTopicSuggestions = [
  'claude code',
  'local-first apps',
  'indie hacking',
  'design systems',
  'ai agents',
  'customer research',
]
