import { NextResponse } from 'next/server'
import { errorJsonResponse } from '@/server/apiHelpers'
import {
  MonidError,
  monidJobProvider,
  reportedCostValue,
  type SearchLinkedInJobsResult,
} from '@/server/monid'
import type { Job, RemoteFilter, SearchResponse } from '@/types/job'

export const runtime = 'nodejs'

const ALLOWED_REMOTE_FILTERS = new Set<RemoteFilter>(['all', 'onsite', 'remote', 'hybrid'])
const MAX_BODY_BYTES = 32 * 1024

function dedupeJobs(jobs: Job[]): Job[] {
  const seen = new Set<string>()
  const result: Job[] = []
  for (const job of jobs) {
    const key = `${job.id}|${job.url}`
    if (seen.has(key)) continue
    seen.add(key)
    result.push(job)
  }
  return result
}

function sortNewestFirst(jobs: Job[]): Job[] {
  return [...jobs].sort((left, right) => {
    const leftDate = left.postedAt ? Date.parse(left.postedAt) : 0
    const rightDate = right.postedAt ? Date.parse(right.postedAt) : 0
    return rightDate - leftDate
  })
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

  const query = String(body.query ?? '').trim()
  const location = String(body.location ?? '').trim()
  const remoteInput = String(body.remote ?? 'all').trim() as RemoteFilter
  const pages = Number(body.pages ?? 1)

  if (!query) {
    return NextResponse.json({ message: 'Add a role or keyword to search for.' }, { status: 400 })
  }
  if (query.length > 500 || location.length > 500) {
    return NextResponse.json(
      { message: 'Keep the role and location under 500 characters.' },
      { status: 400 },
    )
  }
  if (!ALLOWED_REMOTE_FILTERS.has(remoteInput)) {
    return NextResponse.json({ message: 'Choose a valid workplace filter.' }, { status: 400 })
  }
  if (!Number.isInteger(pages) || pages < 1 || pages > 4) {
    return NextResponse.json(
      { message: 'Choose between 1 and 4 pages (10 to 40 listings).' },
      { status: 400 },
    )
  }

  if (!monidJobProvider.isConfigured()) {
    return NextResponse.json(
      {
        message:
          'Monid API key is not configured. Set MONID_API_KEY in .env.local, then restart the server.',
        code: 'NOT_CONFIGURED',
      },
      { status: 401 },
    )
  }

  try {
    const settled = await Promise.allSettled(
      Array.from({ length: pages }, (_, index) =>
        monidJobProvider.searchJobs({
          query,
          location,
          remote: remoteInput,
          page: index + 1,
        }),
      ),
    )

    const fulfilled: SearchLinkedInJobsResult[] = []
    const rejected: PromiseRejectedResult[] = []
    for (const result of settled) {
      if (result.status === 'fulfilled') {
        fulfilled.push(result.value)
      } else {
        rejected.push(result)
      }
    }

    if (fulfilled.length === 0) {
      throw rejected[0]?.reason ?? new MonidError('Monid returned no result pages.')
    }

    const jobs = sortNewestFirst(dedupeJobs(fulfilled.flatMap((result) => result.jobs)))
    const runs = fulfilled.map((result) => result.run)
    const totalCost = runs.reduce((sum, run) => sum + reportedCostValue(run.cost), 0)
    const warnings = rejected.map((result) =>
      result.reason instanceof Error ? result.reason.message : 'One result page failed.',
    )

    const payload: SearchResponse = {
      jobs,
      runs,
      totalCost,
      warnings,
      search: { query, location, remote: remoteInput, pages },
    }
    return NextResponse.json(payload)
  } catch (error) {
    return errorJsonResponse(error)
  }
}
