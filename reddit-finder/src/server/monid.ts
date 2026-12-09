import { createHash } from 'node:crypto'
import type { RedditComment, RedditPost, SortOption, TimeOption } from '@/types/reddit'

const DEFAULT_BASE_URL = 'https://api.monid.ai'
const TERMINAL_STATUSES = new Set(['COMPLETED', 'FAILED', 'BLOCKED', 'STOPPED', 'TIMED_OUT'])
const POLL_INTERVAL_MS = 1_200
const RUN_TIMEOUT_MS = 120_000

export interface MonidErrorOptions {
  status?: number
  code?: string
  hint?: string
  runId?: string
}

export class MonidError extends Error {
  readonly status: number
  readonly code: string
  readonly hint: string
  readonly runId: string

  constructor(message: string, options: MonidErrorOptions = {}) {
    super(message)
    this.name = 'MonidError'
    this.status = options.status ?? 500
    this.code = options.code ?? 'MONID_ERROR'
    this.hint = options.hint ?? ''
    this.runId = options.runId ?? ''
  }
}

interface MonidCost {
  value?: number
  unit?: string
  currency?: string
}

interface MonidErrorShape {
  code?: string
  message?: string
  error?: string | { code?: string; message?: string }
}

interface MonidRun {
  runId?: string
  status?: string
  reason?: string
  cost?: MonidCost | null
  output?: unknown
  errorCode?: string
  message?: string
  providerResponse?: {
    httpStatus?: number | string
    error?: string | MonidErrorShape
  }
}

interface InspectSchema {
  type?: string
  properties?: Record<string, unknown>
}

interface InspectResponse {
  input?: {
    queryParams?: InspectSchema
    body?: InspectSchema
  }
}

type FieldValues = {
  topic?: string
  subreddit?: string
  sort?: SortOption | string
  time?: TimeOption | string
  page?: number
  url?: string
  id?: string
}

export function isConfigured(): boolean {
  return Boolean(process.env.MONID_API_KEY?.trim())
}

export function apiBaseUrl(): string {
  return (process.env.MONID_API_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, '')
}

export function redditConfig() {
  return {
    provider: process.env.REDDIT_PROVIDER?.trim() || 'sft',
    search: process.env.REDDIT_SEARCH_ENDPOINT?.trim() || '/free/reddit/search',
    post: process.env.REDDIT_POST_ENDPOINT?.trim() || '/free/reddit/post',
    comments: process.env.REDDIT_COMMENTS_ENDPOINT?.trim() || '/free/reddit/comments',
  }
}

function requireKey(): string {
  const key = process.env.MONID_API_KEY?.trim()
  if (!key) {
    throw new MonidError(
      'Monid is not connected yet. Add a free API key in the app, or set MONID_API_KEY in .env.local.',
      { status: 401, code: 'NOT_CONFIGURED' },
    )
  }
  return key
}

async function call<T = Record<string, unknown>>(
  path: string,
  options: { method?: string; body?: unknown; key?: string; timeoutMs?: number } = {},
): Promise<{ status: number; data: T | null }> {
  const { method = 'GET', body, key = requireKey(), timeoutMs = 30_000 } = options

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(`${apiBaseUrl()}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })

    const raw = await response.text()
    let data: unknown = null
    if (raw) {
      try {
        data = JSON.parse(raw)
      } catch {
        data = { message: raw.slice(0, 800) }
      }
    }

    if (!response.ok) {
      const errorPayload = data as MonidRun | null
      const providerErr = errorPayload?.providerResponse?.error
      const nestedCode =
        providerErr && typeof providerErr === 'object'
          ? providerErr.code || (typeof providerErr.error === 'object' ? providerErr.error?.code : undefined)
          : undefined
      const code = errorPayload?.errorCode || nestedCode || `HTTP_${response.status}`
      const hint = code === 'WALLET_INSUFFICIENT_FUNDS' ? 'https://app.monid.ai/wallet' : ''
      const message =
        errorPayload?.message ||
        providerErrorMessage(errorPayload) ||
        `Monid request failed with ${response.status}.`
      throw new MonidError(message, {
        status: response.status,
        code,
        hint,
        runId: errorPayload?.runId,
      })
    }

    return { status: response.status, data: data as T | null }
  } catch (error: unknown) {
    if (error instanceof MonidError) throw error
    if (error instanceof Error && error.name === 'AbortError') {
      throw new MonidError('Monid took too long to answer. Try again in a moment.', {
        status: 504,
        code: 'TIMEOUT',
      })
    }
    const message = error instanceof Error ? error.message : 'network error'
    throw new MonidError(`Could not reach Monid: ${message}`, {
      status: 502,
      code: 'NETWORK',
    })
  } finally {
    clearTimeout(timer)
  }
}

function providerErrorMessage(run: MonidRun | null | undefined): string {
  const providerError = run?.providerResponse?.error
  if (!providerError) return ''
  if (typeof providerError === 'string') return providerError
  if (typeof providerError.message === 'string') return providerError.message
  if (typeof providerError.error === 'string') return providerError.error
  if (providerError.error && typeof providerError.error.message === 'string') {
    return providerError.error.message
  }
  try {
    return JSON.stringify(providerError).slice(0, 600)
  } catch {
    return ''
  }
}

function isNotFoundError(error: unknown): error is MonidError {
  return (
    error instanceof MonidError &&
    (error.status === 404 || error.code === 'not_found' || error.code === 'HTTP_404')
  )
}

function assertFinishedRun(run: MonidRun | null): MonidRun {
  if (!run) {
    throw new MonidError('Monid returned an empty run.', { status: 502, code: 'EMPTY_RUN' })
  }

  if (run.status === 'BLOCKED') {
    throw new MonidError(run.reason || 'A Monid wallet control blocked this run.', {
      status: 402,
      code: 'RUN_BLOCKED',
      hint: 'https://app.monid.ai/wallet',
      runId: run.runId,
    })
  }

  if (run.status === 'FAILED') {
    throw new MonidError('Monid could not complete this run.', {
      status: 502,
      code: 'RUN_FAILED',
      runId: run.runId,
    })
  }

  if (run.status === 'TIMED_OUT') {
    throw new MonidError('Reddit took too long to answer. Try a narrower search.', {
      status: 504,
      code: 'RUN_TIMED_OUT',
      runId: run.runId,
    })
  }

  if (run.status === 'STOPPED') {
    throw new MonidError('The Monid run was stopped before it finished.', {
      status: 409,
      code: 'RUN_STOPPED',
      runId: run.runId,
    })
  }

  const providerStatus = Number(run.providerResponse?.httpStatus)
  if (Number.isFinite(providerStatus) && providerStatus >= 400) {
    const detail = providerErrorMessage(run)
    const providerError = run.providerResponse?.error
    const nestedCode =
      providerError && typeof providerError === 'object'
        ? providerError.code ||
          (typeof providerError.error === 'object' ? providerError.error?.code : undefined)
        : undefined
    throw new MonidError(
      detail
        ? `The Reddit source rejected the request: ${detail}`
        : `The Reddit source returned HTTP ${providerStatus}.`,
      {
        status: providerStatus === 404 ? 404 : 502,
        code: nestedCode || (providerStatus === 404 ? 'HTTP_404' : 'PROVIDER_ERROR'),
        runId: run.runId,
      },
    )
  }

  if (run.status !== 'COMPLETED') {
    throw new MonidError(`Monid run ended in an unexpected state: ${run.status ?? 'UNKNOWN'}`, {
      status: 502,
      code: 'UNEXPECTED_RUN_STATE',
      runId: run.runId,
    })
  }

  return run
}

async function waitForRun(runId: string | undefined, key: string): Promise<MonidRun> {
  if (!runId) {
    throw new MonidError('Monid returned an empty run id.', { status: 502, code: 'EMPTY_RUN' })
  }
  const startedAt = Date.now()
  while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
    const { data } = await call<MonidRun>(`/v1/runs/${encodeURIComponent(runId)}`, {
      key,
      timeoutMs: 20_000,
    })
    if (data?.status && TERMINAL_STATUSES.has(data.status)) return assertFinishedRun(data)
  }

  throw new MonidError('Monid is still running after two minutes. Try again in a moment.', {
    status: 504,
    code: 'POLL_TIMEOUT',
    runId,
  })
}

async function runEndpoint(
  {
    provider,
    endpoint,
    input,
    maxCost = 0.01,
    tag,
  }: { provider: string; endpoint: string; input: unknown; maxCost?: number; tag?: string },
  key: string,
): Promise<MonidRun> {
  const { status, data } = await call<MonidRun>('/v1/run', {
    method: 'POST',
    key,
    timeoutMs: RUN_TIMEOUT_MS,
    body: {
      provider,
      endpoint,
      input,
      maxCost,
      ...(tag ? { tag } : {}),
    },
  })

  if (status === 202) return waitForRun(data?.runId, key)
  return assertFinishedRun(data)
}

// Inspect is free. It tells us which parameter names this endpoint actually
// accepts, so the same UI can work with a free endpoint or a paid fallback.
const inspectCache = new Map<string, InspectResponse | null>()

async function inspectEndpoint(
  provider: string,
  endpoint: string,
  key: string,
): Promise<InspectResponse | null> {
  const cacheKey = `${provider}${endpoint}`
  if (inspectCache.has(cacheKey)) return inspectCache.get(cacheKey) ?? null

  try {
    const { data } = await call<InspectResponse>('/v1/inspect', {
      method: 'POST',
      key,
      timeoutMs: 20_000,
      body: { provider, endpoint },
    })
    inspectCache.set(cacheKey, data || null)
    return data || null
  } catch {
    inspectCache.set(cacheKey, null)
    return null
  }
}

const FIELD_ALIASES: Record<keyof FieldValues, string[]> = {
  topic: ['query', 'q', 'keyword', 'keywords', 'search', 'term', 'queryText', 'searchQuery'],
  subreddit: ['subreddit', 'sub', 'community', 'subredditName', 'subreddit_name'],
  sort: ['sort', 'sortBy', 'sort_by', 'order', 'sortOrder', 'sort_order'],
  time: [
    'timeframe',
    'timeFrame',
    'time_frame',
    'time',
    't',
    'range',
    'period',
    'window',
    'postedWithin',
    'posted_within',
  ],
  page: ['page', 'pageNum', 'page_num', 'pageNumber', 'page_number'],
  url: ['url', 'permalink', 'link', 'postUrl', 'post_url', 'postLink', 'post_link', 'post'],
  id: ['id', 'postId', 'post_id', 'name', 'postName', 'post_name', 'post'],
}

// The free sft endpoints express the time window as a rolling "postedWithin"
// enum rather than the app's hour/day/week/month/year/all options.
const POSTED_WITHIN_MAP: Record<string, string> = {
  hour: 'yesterday',
  day: 'yesterday',
  week: 'this-week',
  month: 'this-month',
  year: 'this-year',
  all: 'all-time',
}

function schemaProperties(schema: InspectSchema | undefined): Record<string, unknown> | null {
  if (!schema || schema.type !== 'object' || !schema.properties) return null
  return schema.properties
}

function pickProperty(properties: Record<string, unknown>, aliases: string[]): string | null {
  const keys = Object.keys(properties)
  for (const alias of aliases) {
    const match = keys.find((key) => key.toLowerCase() === alias.toLowerCase())
    if (match) return match
  }
  return null
}

function mappedValues(
  properties: Record<string, unknown>,
  values: FieldValues,
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [field, aliases] of Object.entries(FIELD_ALIASES) as Array<
    [keyof FieldValues, string[]]
  >) {
    const value = values[field]
    if (value === undefined || value === null || value === '') continue
    const key = pickProperty(properties, aliases)
    if (!key) continue
    const raw = String(value)
    if (field === 'id' && result[key] && /^[0-9a-f]{12}$/i.test(raw)) continue
    result[key] =
      field === 'time' && /posted_?within/i.test(key)
        ? POSTED_WITHIN_MAP[raw] || raw
        : raw
  }
  return result
}

function buildRunInput(
  inspection: InspectResponse | null,
  values: FieldValues,
): { input: unknown; kind: 'query' | 'body' } | null {
  const input = inspection?.input
  const queryProperties = schemaProperties(input?.queryParams)
  if (queryProperties) {
    return { input: { queryParams: mappedValues(queryProperties, values) }, kind: 'query' }
  }

  const bodyProperties = schemaProperties(input?.body)
  if (bodyProperties) {
    return { input: mappedValues(bodyProperties, values), kind: 'body' }
  }

  return null
}

function defaultQuery(values: FieldValues) {
  const query: Record<string, string> = {}
  if (values.topic) {
    query.query = values.topic
    query.q = values.topic
  }
  if (values.subreddit) query.subreddit = values.subreddit
  if (values.sort) {
    query.sort = String(values.sort)
    query.sortBy = String(values.sort)
  }
  if (values.time) {
    query.timeframe = String(values.time)
    query.t = String(values.time)
  }
  if (values.url) {
    query.url = values.url
    query.permalink = values.url
  }
  if (values.id) {
    query.id = values.id
    query.post_id = values.id
  }
  return { queryParams: query }
}

async function runMapped({
  provider,
  endpoint,
  values,
  tag,
}: {
  provider: string
  endpoint: string
  values: FieldValues
  tag: string
}): Promise<MonidRun> {
  const key = requireKey()
  const inspection = await inspectEndpoint(provider, endpoint, key)
  const built = buildRunInput(inspection, values)

  if (built) {
    try {
      return await runEndpoint(
        { provider, endpoint, input: built.input, maxCost: 0.01, tag },
        key,
      )
    } catch (error: unknown) {
      // If inspect gave us a schema but the endpoint still rejects the shape,
      // try the common query-param spelling before surfacing the error.
      if (!(error instanceof MonidError) || error.status !== 400) throw error
    }
  }

  try {
    return await runEndpoint(
      { provider, endpoint, input: defaultQuery(values), maxCost: 0.01, tag },
      key,
    )
  } catch (error: unknown) {
    if (!(error instanceof MonidError) || error.status !== 400) throw error
    const fallback = {
      queryParams: {
        ...(values.topic ? { query: values.topic } : {}),
        ...(values.subreddit ? { subreddit: values.subreddit } : {}),
        ...(values.sort ? { sort: String(values.sort) } : {}),
        ...(values.time ? { timeframe: String(values.time) } : {}),
        ...(values.url ? { url: values.url } : {}),
        ...(values.id ? { post_id: values.id } : {}),
      },
    }
    return runEndpoint({ provider, endpoint, input: fallback, maxCost: 0.01, tag }, key)
  }
}

function reportedCostValue(cost: MonidCost | null | undefined): number {
  if (!cost) return 0
  const value = Number(cost.value) || 0
  if (cost.unit === 'MICRO_DOLLAR') return value / 1_000_000
  if (cost.unit === 'CENT') return value / 100
  return value
}

function hashPost(seed: string): string {
  return createHash('sha1').update(String(seed || '')).digest('hex').slice(0, 12)
}

function asNumber(value: unknown, fallback = 0): number {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

function asNullableNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function asDate(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'number' || /^\d+(\.\d+)?$/.test(String(value))) {
    const number = Number(value)
    if (!Number.isFinite(number)) return null
    const milliseconds = number > 1_000_000_000_000 ? number : number * 1000
    const date = new Date(milliseconds)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
  }
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function normalizeSubreddit(value: unknown): string {
  const raw = String(value || '').trim()
  if (!raw) return 'r/unknown'
  const cleaned = raw
    .replace(/^https?:\/\/[^/]+\//, '')
    .replace(/^\/+/, '')
    .replace(/^r\//i, '')
    .replace(/\/+$/, '')
  return `r/${cleaned || 'unknown'}`
}

function absoluteRedditUrl(value: unknown): string {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/')) return `https://www.reddit.com${raw}`
  return `https://www.reddit.com/${raw.replace(/^\/+/, '')}`
}

function thumbnailOf(raw: Record<string, unknown>): string | null {
  const candidate =
    raw.thumbnail || raw.thumbnail_url || raw.thumbnailUrl || raw.image || raw.imageUrl
  if (typeof candidate !== 'string') return null
  if (!/^https?:\/\//i.test(candidate)) return null
  return candidate
}

function authorName(raw: unknown): string {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>
    const handle = String(obj.handle || obj.name || obj.username || '').trim()
    if (handle) return handle
    const display = String(obj.displayName || obj.display_name || '').trim()
    if (display) return display
    return '[deleted]'
  }
  return String(raw || '').trim() || '[deleted]'
}

export function normalizePost(raw: unknown): RedditPost | null {
  if (!raw || typeof raw !== 'object') return null
  const rawObj = raw as Record<string, unknown>
  const item =
    rawObj.data && typeof rawObj.data === 'object'
      ? (rawObj.data as Record<string, unknown>)
      : rawObj
  const permalink = absoluteRedditUrl(
    item.permalink || item.link || item.url || item.postUrl || item.post_url || '',
  )
  const externalUrl = String(
    item.url_overridden_by_dest || item.url || item.externalUrl || item.link || '',
  ).trim()
  const url = externalUrl && /^https?:\/\//i.test(externalUrl) ? externalUrl : permalink
  const title = String(item.title || item.headline || item.name || '').trim()
  if (!title && !permalink) return null

  const selfText = String(
    item.selftext || item.self_text || item.body || item.text || item.content || item.description || '',
  ).trim()

  const id = String(
    item.id || item.postId || item.post_id || item.name || hashPost(permalink || title),
  )
  const domain =
    (typeof item.domain === 'string' && item.domain) ||
    (url
      ? (() => {
          try {
            return new URL(url).hostname.replace(/^www\./, '')
          } catch {
            return null
          }
        })()
      : null)

  return {
    id,
    title: title || 'Untitled Reddit post',
    subreddit: normalizeSubreddit(
      item.subreddit || item.subreddit_name_prefixed || item.sub || item.community,
    ),
    author: authorName(item.author ?? item.username ?? item.user),
    score: asNumber(item.score ?? item.likes ?? item.ups ?? item.upvotes ?? item.points, 0),
    commentCount: asNumber(
      item.num_comments ??
        item.numComments ??
        item.commentCount ??
        item.comment_count ??
        (typeof item.comments === 'number' ? item.comments : undefined),
      0,
    ),
    url: url || permalink,
    permalink,
    selfText,
    createdAt: asDate(
      item.created_utc ??
        item.created ??
        item.createdAt ??
        item.created_at ??
        item.postedAt ??
        item.posted_at ??
        item.date ??
        item.publishedAt,
    ),
    flair:
      typeof (item.link_flair_text || item.flair || item.flairText) === 'string'
        ? String(item.link_flair_text || item.flair || item.flairText)
        : null,
    upvoteRatio: asNullableNumber(item.upvote_ratio ?? item.upvoteRatio),
    isSelf: Boolean(item.is_self ?? item.isSelf ?? selfText),
    over18: Boolean(item.over_18 ?? item.over18 ?? item.nsfw),
    thumbnail: thumbnailOf(item),
    domain: domain || null,
    source: 'monid',
  }
}

function unwrapItem(item: unknown): unknown {
  if (!item || typeof item !== 'object') return item
  const obj = item as Record<string, unknown>
  if (obj.kind && obj.data && typeof obj.data === 'object') return obj.data
  if (obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)) return obj.data
  return item
}

function extractList(output: unknown, keys: string[]): unknown[] {
  if (!output) return []
  if (Array.isArray(output)) return output
  if (typeof output !== 'object') return []

  const obj = output as Record<string, unknown>
  for (const key of keys) {
    const value = obj[key]
    if (Array.isArray(value)) return value
    if (value && typeof value === 'object') {
      const nested = extractList(value, keys)
      if (nested.length > 0) return nested
    }
  }

  if (obj.title || obj.permalink) return [output]
  return []
}

export function extractPosts(output: unknown): RedditPost[] {
  const candidates = [
    'posts',
    'results',
    'items',
    'children',
    'listings',
    'data',
    'post',
    'posts_list',
    'list',
    'feed',
  ]
  const list = extractList(output, candidates)
  return list
    .map(unwrapItem)
    .map(normalizePost)
    .filter((post): post is RedditPost => post !== null)
}

function extractComments(output: unknown): unknown[] {
  const candidates = ['comments', 'results', 'items', 'children', 'data', 'comment_list', 'list']
  const list = extractList(output, candidates)
  return list.map(unwrapItem)
}

type RawCommentItem = Record<string, unknown> & { __depth?: number }

function flattenComments(
  raw: unknown,
  depth = 0,
  output: RawCommentItem[] = [],
): RawCommentItem[] {
  if (!raw || typeof raw !== 'object') return output
  if (Array.isArray(raw)) {
    for (const item of raw) flattenComments(item, depth, output)
    return output
  }

  const unwrapped = unwrapItem(raw)
  if (!unwrapped || typeof unwrapped !== 'object') return output
  const item = unwrapped as Record<string, unknown>
  if (item.body || item.text || item.content) {
    output.push({ ...item, __depth: depth })
  }

  const replies = item.replies
  if (replies) {
    if (Array.isArray(replies)) {
      for (const reply of replies) flattenComments(reply, depth + 1, output)
    } else if (typeof replies === 'object') {
      const replyObj = replies as Record<string, unknown>
      const replyData =
        replyObj.data && typeof replyObj.data === 'object'
          ? (replyObj.data as Record<string, unknown>)
          : null
      const children = replyData?.children || replyObj.children || replyObj.data || replies
      if (Array.isArray(children)) {
        for (const reply of children) flattenComments(reply, depth + 1, output)
      } else if (children && typeof children === 'object') {
        flattenComments(children, depth + 1, output)
      }
    }
  }

  return output
}

export function normalizeComments(output: unknown): RedditComment[] {
  const raw = extractComments(output)
  const flattened = flattenComments(raw)
  return flattened
    .map((item, index) => ({
      id: String(item.id || item.commentId || item.comment_id || item.name || `comment-${index}`),
      author: authorName(item.author ?? item.username ?? item.user),
      body: String(item.body || item.text || item.content || '').trim(),
      score: asNumber(item.score ?? item.likes ?? item.ups ?? item.upvotes ?? item.points, 0),
      createdAt: asDate(
        item.created_utc ??
          item.created ??
          item.createdAt ??
          item.created_at ??
          item.postedAt ??
          item.posted_at ??
          item.date,
      ),
      depth: Math.min(Number(item.depth ?? item.__depth) || 0, 4),
      isOp: false,
    }))
    .filter((comment) => Boolean(comment.body))
}

export async function searchRedditPosts({
  topic,
  subreddit,
  sort = 'relevance',
  time = 'month',
}: {
  topic: string
  subreddit: string
  sort?: SortOption
  time?: TimeOption
}) {
  const config = redditConfig()
  let run: MonidRun
  try {
    run = await runMapped({
      provider: config.provider,
      endpoint: config.search,
      values: { topic, subreddit, sort, time },
      tag: 'redditfinder-search',
    })
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return {
        posts: [],
        meta: {
          runId: error.runId,
          cost: 0,
          resultCount: 0,
          fetchedAt: new Date().toISOString(),
        },
      }
    }
    throw error
  }

  const posts = extractPosts(run.output)

  // The free sft search endpoint only accepts a keyword query and a time
  // window, so subreddit filtering and ordering happen here on the result set.
  const wantedSubreddit = subreddit.replace(/^r\//i, '').trim().toLowerCase()
  const filtered = wantedSubreddit
    ? posts.filter(
        (post) => post.subreddit.replace(/^r\//i, '').toLowerCase() === wantedSubreddit,
      )
    : posts

  const byDateDesc = (a: RedditPost, b: RedditPost) =>
    Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '')
  const sorted = [...filtered]
  if (sort === 'top') sorted.sort((a, b) => b.score - a.score)
  else if (sort === 'new') sorted.sort(byDateDesc)
  else if (sort === 'comments') sorted.sort((a, b) => b.commentCount - a.commentCount)
  else if (sort === 'hot')
    sorted.sort((a, b) => b.score + b.commentCount - (a.score + a.commentCount))

  return {
    posts: sorted,
    meta: {
      runId: run.runId || '',
      cost: reportedCostValue(run.cost),
      resultCount: sorted.length,
      fetchedAt: new Date().toISOString(),
    },
  }
}

export async function getRedditPost({ url, id }: { url?: string; id?: string }) {
  const config = redditConfig()
  try {
    const run = await runMapped({
      provider: config.provider,
      endpoint: config.post,
      values: { url, id },
      tag: 'redditfinder-post',
    })

    const posts = extractPosts(run.output)
    return {
      post: posts[0] || null,
      meta: { runId: run.runId || '', cost: reportedCostValue(run.cost) },
    }
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return {
        post: null,
        meta: { runId: error.runId, cost: 0 },
      }
    }
    throw error
  }
}

export async function getRedditComments({ url, id }: { url?: string; id?: string }) {
  const config = redditConfig()
  try {
    const run = await runMapped({
      provider: config.provider,
      endpoint: config.comments,
      values: { url, id },
      tag: 'redditfinder-comments',
    })

    const posts = extractPosts(run.output)
    return {
      comments: normalizeComments(run.output),
      post: posts[0] || null,
      meta: { runId: run.runId || '', cost: reportedCostValue(run.cost) },
    }
  } catch (error: unknown) {
    if (isNotFoundError(error)) {
      return {
        comments: [],
        post: null,
        meta: { runId: error.runId, cost: 0 },
      }
    }
    throw error
  }
}
