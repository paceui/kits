import { NextResponse } from 'next/server'
import { errorJsonResponse } from '@/server/apiHelpers'
import { isConfigured, searchRedditPosts } from '@/server/monid'
import type { SortOption, TimeOption } from '@/types/reddit'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 32 * 1024
const ALLOWED_SORTS = new Set<SortOption>(['relevance', 'hot', 'top', 'new', 'comments'])
const ALLOWED_TIMES = new Set<TimeOption>(['hour', 'day', 'week', 'month', 'year', 'all'])

function normalizeSubreddit(value: unknown): string {
  return String(value || '')
    .trim()
    .replace(/^r\//i, '')
    .replace(/^\/+|\/+$/g, '')
}

export async function POST(request: Request) {
  let body: Record<string, unknown> = {}
  try {
    const raw = await request.text()
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json({ message: 'That request is too large.' }, { status: 413 })
    }
    body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
  } catch {
    return NextResponse.json({ message: 'Invalid JSON request body.' }, { status: 400 })
  }

  const topic = String(body.topic || '').trim()
  const subreddit = normalizeSubreddit(body.subreddit)
  const sort = String(body.sort || 'relevance').trim() as SortOption
  const time = String(body.time || 'month').trim() as TimeOption

  if (!topic) {
    return NextResponse.json({ message: 'Add a topic before searching Reddit.' }, { status: 400 })
  }
  if (topic.length > 300) {
    return NextResponse.json(
      { message: 'Keep the topic under 300 characters.' },
      { status: 400 },
    )
  }
  if (subreddit.length > 100) {
    return NextResponse.json(
      { message: 'Keep the subreddit name under 100 characters.' },
      { status: 400 },
    )
  }
  if (!ALLOWED_SORTS.has(sort)) {
    return NextResponse.json({ message: 'Choose a valid sort order.' }, { status: 400 })
  }
  if (!ALLOWED_TIMES.has(time)) {
    return NextResponse.json({ message: 'Choose a valid time window.' }, { status: 400 })
  }
  if (!isConfigured()) {
    return NextResponse.json(
      {
        message: 'No API key found. Add MONID_API_KEY to .env.local and restart the server.',
        code: 'NOT_CONFIGURED',
      },
      { status: 401 },
    )
  }

  try {
    const result = await searchRedditPosts({ topic, subreddit, sort, time })
    return NextResponse.json({
      posts: result.posts,
      meta: {
        query: topic,
        subreddit,
        sort,
        time,
        resultCount: result.posts.length,
        fetchedAt: result.meta.fetchedAt,
        runId: result.meta.runId,
        cost: result.meta.cost,
        source: 'monid',
      },
      warnings: [],
    })
  } catch (error) {
    return errorJsonResponse(error)
  }
}
