import { createHash } from 'node:crypto'

const DEFAULT_BASE_URL = 'https://api.monid.ai'
const TERMINAL_STATUSES = new Set(['COMPLETED', 'FAILED', 'BLOCKED', 'STOPPED', 'TIMED_OUT'])
const POLL_INTERVAL_MS = 1_200
const RUN_TIMEOUT_MS = 120_000

export class MonidError extends Error {
  constructor(message, options = {}) {
    super(message)
    this.name = 'MonidError'
    this.status = options.status ?? 500
    this.code = options.code ?? 'MONID_ERROR'
    this.hint = options.hint ?? ''
    this.runId = options.runId ?? ''
  }
}

export function isConfigured() {
  return Boolean(process.env.MONID_API_KEY?.trim())
}

export function apiBaseUrl() {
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

function requireKey() {
  const key = process.env.MONID_API_KEY?.trim()
  if (!key) {
    throw new MonidError(
      'Monid is not connected yet. Add a free API key in the app, or set MONID_API_KEY in .env.local.',
      { status: 401, code: 'NOT_CONFIGURED' },
    )
  }
  return key
}

async function call(path, options = {}) {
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
    let data = null
    if (raw) {
      try {
        data = JSON.parse(raw)
      } catch {
        data = { message: raw.slice(0, 800) }
      }
    }

    if (!response.ok) {
      const code = data?.errorCode || `HTTP_${response.status}`
      const hint = code === 'WALLET_INSUFFICIENT_FUNDS' ? 'https://app.monid.ai/wallet' : ''
      throw new MonidError(data?.message || `Monid request failed with ${response.status}.`, {
        status: response.status,
        code,
        hint,
      })
    }

    return { status: response.status, data }
  } catch (error) {
    if (error instanceof MonidError) throw error
    if (error?.name === 'AbortError') {
      throw new MonidError('Monid took too long to answer. Try again in a moment.', {
        status: 504,
        code: 'TIMEOUT',
      })
    }
    throw new MonidError(`Could not reach Monid: ${error?.message || 'network error'}`, {
      status: 502,
      code: 'NETWORK',
    })
  } finally {
    clearTimeout(timer)
  }
}

function providerErrorMessage(run) {
  const providerError = run?.providerResponse?.error
  if (!providerError) return ''
  if (typeof providerError === 'string') return providerError
  if (typeof providerError.message === 'string') return providerError.message
  try {
    return JSON.stringify(providerError).slice(0, 600)
  } catch {
    return ''
  }
}

function assertFinishedRun(run) {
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
    throw new MonidError(
      detail
        ? `The Reddit source rejected the request: ${detail}`
        : `The Reddit source returned HTTP ${providerStatus}.`,
      { status: 502, code: 'PROVIDER_ERROR', runId: run.runId },
    )
  }

  if (run.status !== 'COMPLETED') {
    throw new MonidError(`Monid run ended in an unexpected state: ${run.status}`, {
      status: 502,
      code: 'UNEXPECTED_RUN_STATE',
      runId: run.runId,
    })
  }

  return run
}

async function waitForRun(runId, key) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
    const { data } = await call(`/v1/runs/${encodeURIComponent(runId)}`, {
      key,
      timeoutMs: 20_000,
    })
    if (TERMINAL_STATUSES.has(data?.status)) return assertFinishedRun(data)
  }

  throw new MonidError('Monid is still running after two minutes. Try again in a moment.', {
    status: 504,
    code: 'POLL_TIMEOUT',
    runId,
  })
}

async function runEndpoint({ provider, endpoint, input, maxCost = 0.01, tag }, key) {
  const { status, data } = await call('/v1/run', {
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
const inspectCache = new Map()

async function inspectEndpoint(provider, endpoint, key) {
  const cacheKey = `${provider}${endpoint}`
  if (inspectCache.has(cacheKey)) return inspectCache.get(cacheKey)

  try {
    const { data } = await call('/v1/inspect', {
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

const FIELD_ALIASES = {
  topic: ['query', 'q', 'keyword', 'keywords', 'search', 'term', 'queryText', 'searchQuery'],
  subreddit: ['subreddit', 'sub', 'community', 'subredditName', 'subreddit_name'],
  sort: ['sort', 'sortBy', 'sort_by', 'order', 'sortOrder', 'sort_order'],
  time: ['timeframe', 'timeFrame', 'time_frame', 'time', 't', 'range', 'period', 'window'],
  page: ['page', 'pageNum', 'page_num', 'pageNumber', 'page_number'],
  url: ['url', 'permalink', 'link', 'postUrl', 'post_url', 'postLink', 'post_link'],
  id: ['id', 'postId', 'post_id', 'name', 'postName', 'post_name'],
}

function schemaProperties(schema) {
  if (!schema || schema.type !== 'object' || !schema.properties) return null
  return schema.properties
}

function pickProperty(properties, aliases) {
  const keys = Object.keys(properties)
  for (const alias of aliases) {
    const match = keys.find((key) => key.toLowerCase() === alias.toLowerCase())
    if (match) return match
  }
  return null
}

function mappedValues(properties, values) {
  const result = {}
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    const value = values[field]
    if (value === undefined || value === null || value === '') continue
    const key = pickProperty(properties, aliases)
    if (key) result[key] = String(value)
  }
  return result
}

function buildRunInput(inspection, values) {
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

function defaultQuery(values) {
  const query = {}
  if (values.topic) {
    query.query = values.topic
    query.q = values.topic
  }
  if (values.subreddit) query.subreddit = values.subreddit
  if (values.sort) {
    query.sort = values.sort
    query.sortBy = values.sort
  }
  if (values.time) {
    query.timeframe = values.time
    query.t = values.time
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

async function runMapped({ provider, endpoint, values, tag }) {
  const key = requireKey()
  const inspection = await inspectEndpoint(provider, endpoint, key)
  const built = buildRunInput(inspection, values)

  if (built) {
    try {
      return await runEndpoint(
        { provider, endpoint, input: built.input, maxCost: 0.01, tag },
        key,
      )
    } catch (error) {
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
  } catch (error) {
    if (!(error instanceof MonidError) || error.status !== 400) throw error
    const fallback = {
      queryParams: {
        ...(values.topic ? { query: values.topic } : {}),
        ...(values.subreddit ? { subreddit: values.subreddit } : {}),
        ...(values.sort ? { sort: values.sort } : {}),
        ...(values.time ? { timeframe: values.time } : {}),
        ...(values.url ? { url: values.url } : {}),
        ...(values.id ? { post_id: values.id } : {}),
      },
    }
    return runEndpoint({ provider, endpoint, input: fallback, maxCost: 0.01, tag }, key)
  }
}

function reportedCostValue(cost) {
  if (!cost) return 0
  const value = Number(cost.value) || 0
  if (cost.unit === 'MICRO_DOLLAR') return value / 1_000_000
  if (cost.unit === 'CENT') return value / 100
  return value
}

function hashPost(seed) {
  return createHash('sha1').update(String(seed || '')).digest('hex').slice(0, 12)
}

function asNumber(value, fallback = 0) {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

function asDate(value) {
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

function normalizeSubreddit(value) {
  const raw = String(value || '').trim()
  if (!raw) return 'r/unknown'
  const cleaned = raw.replace(/^https?:\/\/[^/]+\//, '').replace(/^\/+/, '').replace(/^r\//i, '').replace(/\/+$/, '')
  return `r/${cleaned || 'unknown'}`
}

function absoluteRedditUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/')) return `https://www.reddit.com${raw}`
  return `https://www.reddit.com/${raw.replace(/^\/+/, '')}`
}

function thumbnailOf(raw) {
  const candidate = raw.thumbnail || raw.thumbnail_url || raw.image || raw.imageUrl
  if (typeof candidate !== 'string') return null
  if (!/^https?:\/\//i.test(candidate)) return null
  return candidate
}

export function normalizePost(raw) {
  if (!raw || typeof raw !== 'object') return null
  const item = raw.data && typeof raw.data === 'object' ? raw.data : raw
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

  const id = String(item.id || item.postId || item.post_id || item.name || hashPost(permalink || title))
  const domain = item.domain || (url ? (() => {
    try { return new URL(url).hostname.replace(/^www\./, '') } catch { return null }
  })() : null)

  return {
    id,
    title: title || 'Untitled Reddit post',
    subreddit: normalizeSubreddit(item.subreddit || item.subreddit_name_prefixed || item.sub || item.community),
    author: String(item.author || item.username || item.user || '[deleted]').trim() || '[deleted]',
    score: asNumber(item.score ?? item.ups ?? item.upvotes ?? item.points, 0),
    commentCount: asNumber(
      item.num_comments ?? item.numComments ?? item.commentCount ?? item.comment_count ??
      (typeof item.comments === 'number' ? item.comments : undefined),
      0,
    ),
    url: url || permalink,
    permalink,
    selfText,
    createdAt: asDate(item.created_utc ?? item.created ?? item.createdAt ?? item.created_at ?? item.date ?? item.publishedAt),
    flair: item.link_flair_text || item.flair || item.flairText || null,
    upvoteRatio: item.upvote_ratio === undefined ? null : asNumber(item.upvote_ratio, null),
    isSelf: Boolean(item.is_self ?? item.isSelf ?? selfText),
    over18: Boolean(item.over_18 ?? item.over18 ?? item.nsfw),
    thumbnail: thumbnailOf(item),
    domain: domain || null,
    source: 'monid',
  }
}

function unwrapItem(item) {
  if (!item || typeof item !== 'object') return item
  if (item.kind && item.data && typeof item.data === 'object') return item.data
  if (item.data && typeof item.data === 'object' && !Array.isArray(item.data)) return item.data
  return item
}

function extractList(output, keys) {
  if (!output) return []
  if (Array.isArray(output)) return output
  if (typeof output !== 'object') return []

  for (const key of keys) {
    const value = output[key]
    if (Array.isArray(value)) return value
    if (value && typeof value === 'object') {
      const nested = extractList(value, keys)
      if (nested.length > 0) return nested
    }
  }

  if (output.title || output.permalink) return [output]
  return []
}

export function extractPosts(output) {
  const candidates = ['posts', 'results', 'items', 'children', 'listings', 'data', 'post', 'posts_list', 'list', 'feed']
  const list = extractList(output, candidates)
  return list.map(unwrapItem).map(normalizePost).filter(Boolean)
}

function extractComments(output) {
  const candidates = ['comments', 'results', 'items', 'children', 'data', 'comment_list', 'list']
  const list = extractList(output, candidates)
  return list.map(unwrapItem)
}

function flattenComments(raw, depth = 0, output = []) {
  if (!raw || typeof raw !== 'object') return output
  if (Array.isArray(raw)) {
    for (const item of raw) flattenComments(item, depth, output)
    return output
  }

  const item = unwrapItem(raw)
  if (!item || typeof item !== 'object') return output
  if (item.body || item.text || item.content) {
    output.push({ ...item, __depth: depth })
  }

  const replies = item.replies
  if (replies) {
    if (Array.isArray(replies)) {
      for (const reply of replies) flattenComments(reply, depth + 1, output)
    } else if (typeof replies === 'object') {
      const children = replies?.data?.children || replies?.children || replies?.data || replies
      if (Array.isArray(children)) {
        for (const reply of children) flattenComments(reply, depth + 1, output)
      } else if (children && typeof children === 'object') {
        flattenComments(children, depth + 1, output)
      }
    }
  }

  return output
}

export function normalizeComments(output) {
  const raw = extractComments(output)
  const flattened = flattenComments(raw)
  return flattened.map((item, index) => ({
    id: String(item.id || item.commentId || item.comment_id || item.name || `comment-${index}`),
    author: String(item.author || item.username || item.user || '[deleted]').trim() || '[deleted]',
    body: String(item.body || item.text || item.content || '').trim(),
    score: asNumber(item.score ?? item.ups ?? item.upvotes ?? item.points, 0),
    createdAt: asDate(item.created_utc ?? item.created ?? item.createdAt ?? item.created_at ?? item.date),
    depth: Math.min(Number(item.__depth) || 0, 4),
    isOp: false,
  })).filter((comment) => comment.body)
}

export async function searchRedditPosts({ topic, subreddit, sort = 'relevance', time = 'month' }) {
  const config = redditConfig()
  const run = await runMapped({
    provider: config.provider,
    endpoint: config.search,
    values: { topic, subreddit, sort, time },
    tag: 'threadline-search',
  })

  const posts = extractPosts(run.output)
  return {
    posts,
    meta: {
      runId: run.runId || '',
      cost: reportedCostValue(run.cost),
      resultCount: posts.length,
      fetchedAt: new Date().toISOString(),
    },
  }
}

export async function getRedditPost({ url, id }) {
  const config = redditConfig()
  const run = await runMapped({
    provider: config.provider,
    endpoint: config.post,
    values: { url, id },
    tag: 'threadline-post',
  })

  const posts = extractPosts(run.output)
  return {
    post: posts[0] || null,
    meta: { runId: run.runId || '', cost: reportedCostValue(run.cost) },
  }
}

export async function getRedditComments({ url, id }) {
  const config = redditConfig()
  const run = await runMapped({
    provider: config.provider,
    endpoint: config.comments,
    values: { url, id },
    tag: 'threadline-comments',
  })

  const posts = extractPosts(run.output)
  return {
    comments: normalizeComments(run.output),
    post: posts[0] || null,
    meta: { runId: run.runId || '', cost: reportedCostValue(run.cost) },
  }
}

