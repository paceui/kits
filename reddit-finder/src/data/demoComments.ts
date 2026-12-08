import type { RedditComment, RedditPost } from '@/types/reddit'

function minutesAfter(post: RedditPost, minutes: number): string {
  const base = post.createdAt ? Date.parse(post.createdAt) : Date.now()
  return new Date(base + minutes * 60_000).toISOString()
}

const generic: Array<Pick<RedditComment, 'author' | 'body' | 'score' | 'depth'>> = [
  {
    author: 'second_opinion',
    body: 'This matches my experience. The hard part is not the search, it is deciding which threads are worth opening twice.',
    score: 48,
    depth: 0,
  },
  {
    author: 'build_in_public',
    body: 'I would love to see the ranking logic. Are you weighting replies, recency, or just raw score?',
    score: 21,
    depth: 1,
  },
  {
    author: 'quiet_builder',
    body: 'Mostly replies and recency. A 300-comment thread from this week is usually more useful than a 5k-upvote screenshot from last year.',
    score: 33,
    depth: 2,
  },
  {
    author: 'pragmatic_pete',
    body: 'Saving this. I have been putting off a similar tool because I assumed it needed a backend and a database.',
    score: 12,
    depth: 0,
  },
]

export function demoCommentsFor(post: RedditPost): RedditComment[] {
  const extra: Record<string, Array<Pick<RedditComment, 'author' | 'body' | 'score' | 'depth'>>> = {
    'demo-local-reddit-reader': [
      {
        author: 'local_first_larry',
        body: 'The local server for the key is the right call. I tried putting the provider key in the browser once and immediately regretted it.',
        score: 64,
        depth: 0,
      },
      {
        author: 'skeptical_sam',
        body: 'How do you handle the free-tier limits? Do you cache a full day of results or call every time?',
        score: 19,
        depth: 1,
      },
    ],
    'demo-claude-reddit': [
      {
        author: 'agent_andy',
        body: 'The gateway approach works well. I keep a tiny adapter so I can swap providers without touching the UI.',
        score: 71,
        depth: 0,
      },
    ],
    'demo-reddit-search-broken': [
      {
        author: 'search_nerd',
        body: 'Sorting by comments is underrated. The best answers are usually buried three replies deep.',
        score: 55,
        depth: 0,
      },
    ],
  }

  const rows = [...(extra[post.id] || []), ...generic]
  return rows.map((row, index) => ({
    id: `${post.id}-comment-${index}`,
    author: row.author,
    body: row.body,
    score: row.score,
    createdAt: minutesAfter(post, 8 + index * 17),
    depth: row.depth,
    isOp: row.author === post.author,
  }))
}
