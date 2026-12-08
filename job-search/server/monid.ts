import { createHash } from 'node:crypto'
import type { Job, RemoteFilter, RunSummary, WorkMode } from '../src/types/job.ts'
import { getMonidApiKey, getMonidBaseUrl } from './config.ts'

const TERMINAL_STATUSES = new Set([
  'COMPLETED',
  'FAILED',
  'BLOCKED',
  'STOPPED',
  'TIMED_OUT',
])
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

export interface MonidCost {
  value: number
  unit: string
  currency: string
}

export interface RawMonidJob {
  job_id?: string | number
  id?: string | number
  title?: string
  company?: string
  location?: string
  link?: string
  url?: string
  posted_at?: string | null
  postedAt?: string | null
  description?: string | null
  seniority?: string | null
  employment_type?: string | null
  employmentType?: string | null
  job_function?: string | null
  jobFunction?: string | null
  industries?: string | null
}

interface MonidRunOutput {
  jobs?: unknown
  job?: unknown
  pagination?: unknown
  search_parameters?: unknown
}

interface MonidProviderError {
  message?: unknown
}

interface MonidRunResponse {
  runId?: string
  status?: string
  reason?: string
  cost?: MonidCost | null
  output?: MonidRunOutput
  providerResponse?: {
    httpStatus?: number | string
    error?: string | MonidProviderError
  }
}

interface MonidApiErrorBody {
  errorCode?: string
  message?: string
}

interface CallOptions {
  method?: 'GET' | 'POST'
  body?: unknown
  key?: string
  timeoutMs?: number
}

interface RunEndpointInput {
  provider: string
  endpoint: string
  input: Record<string, unknown>
  maxCost?: number
  tag?: string
}

export interface SearchLinkedInJobsInput {
  query: string
  location: string
  remote?: RemoteFilter
  page?: number
}

export interface SearchLinkedInJobsResult {
  jobs: Job[]
  run: RunSummary
  pagination: unknown
  searchParameters: unknown
}

export interface GetLinkedInJobResult {
  job: Job | null
  raw: unknown
  run: {
    runId: string
    cost: MonidCost | null
  }
}

export interface JobSearchProvider {
  isConfigured(): boolean
  searchJobs(input: SearchLinkedInJobsInput): Promise<SearchLinkedInJobsResult>
  getJobDetail(jobId: string): Promise<GetLinkedInJobResult>
}

export function isConfigured(): boolean {
  return Boolean(getMonidApiKey())
}

function requireKey(): string {
  const key = getMonidApiKey()
  if (!key) {
    throw new MonidError(
      'Monid API key is not configured. Set MONID_API_KEY in .env.local or directly in server/config.ts.',
      { status: 401, code: 'NOT_CONFIGURED' },
    )
  }
  return key
}

export function reportedCostValue(reportedCost: MonidCost | null | undefined): number {
  if (!reportedCost) return 0
  const value = Number(reportedCost.value) || 0
  if (reportedCost.unit === 'MICRO_DOLLAR') return value / 1_000_000
  if (reportedCost.unit === 'CENT') return value / 100
  return value
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504])
const RETRY_BACKOFF_MS = [500, 1_000, 2_000]

function retryDelayMs(response: Response | null, attempt: number): number {
  const backoff = RETRY_BACKOFF_MS[attempt] ?? 2_000
  if (!response) return backoff
  const retryAfter = response.headers.get('retry-after')
  if (!retryAfter) return backoff
  const seconds = Number(retryAfter)
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1_000, 30_000)
  const retryAt = Date.parse(retryAfter)
  if (Number.isFinite(retryAt)) return Math.min(Math.max(retryAt - Date.now(), 0), 30_000)
  return backoff
}

async function call<T>(endpointPath: string, options: CallOptions = {}): Promise<{ status: number; data: T | null }> {
  const {
    method = 'GET',
    body,
    key = requireKey(),
    timeoutMs = 30_000,
  } = options

  let lastResponse: Response | null = null
  for (let attempt = 0; attempt <= RETRY_BACKOFF_MS.length; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(`${getMonidBaseUrl()}${endpointPath}`, {
        method,
        headers: {
          Authorization: `Bearer ${key}`,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      })

      if (!response.ok && RETRYABLE_STATUSES.has(response.status) && attempt < RETRY_BACKOFF_MS.length) {
        lastResponse = response
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs(response, attempt)))
        continue
      }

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
        const errBody = asRecord(data) as MonidApiErrorBody | null
        const code = typeof errBody?.errorCode === 'string' ? errBody.errorCode : `HTTP_${response.status}`
        const hint = code === 'WALLET_INSUFFICIENT_FUNDS' ? 'https://app.monid.ai/wallet' : ''
        const message =
          typeof errBody?.message === 'string' && errBody.message
            ? errBody.message
            : `Monid request failed with ${response.status}.`
        throw new MonidError(message, { status: response.status, code, hint })
      }

      return { status: response.status, data: data as T | null }
    } catch (error) {
      if (error instanceof MonidError) throw error
      if (error instanceof Error && error.name === 'AbortError') {
        if (attempt < RETRY_BACKOFF_MS.length && lastResponse !== null) {
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs(lastResponse, attempt)))
          continue
        }
        throw new MonidError('Monid took too long to answer. Try again in a moment.', {
          status: 504,
          code: 'TIMEOUT',
        })
      }
      const message = error instanceof Error ? error.message : 'network error'
      if (attempt < RETRY_BACKOFF_MS.length) {
        lastResponse = null
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs(null, attempt)))
        continue
      }
      throw new MonidError(`Could not reach Monid: ${message}`, {
        status: 502,
        code: 'NETWORK',
      })
    } finally {
      clearTimeout(timer)
    }
  }

  throw new MonidError('Monid request failed after retries.', {
    status: lastResponse?.status ?? 502,
    code: 'RETRY_EXHAUSTED',
  })
}

function providerErrorMessage(run: MonidRunResponse): string {
  const providerError = run.providerResponse?.error
  if (!providerError) return ''
  if (typeof providerError === 'string') return providerError
  if (typeof providerError.message === 'string') return providerError.message
  try {
    return JSON.stringify(providerError).slice(0, 600)
  } catch {
    return ''
  }
}

function assertFinishedRun(run: MonidRunResponse | null): MonidRunResponse {
  if (!run) {
    throw new MonidError('Monid returned an empty run.', { status: 502, code: 'EMPTY_RUN' })
  }

  const runId = run.runId ?? ''

  if (run.status === 'BLOCKED') {
    throw new MonidError(run.reason || 'A Monid wallet control blocked this run.', {
      status: 402,
      code: 'RUN_BLOCKED',
      hint: 'https://app.monid.ai/wallet',
      runId,
    })
  }

  if (run.status === 'FAILED') {
    throw new MonidError('Monid could not complete this run.', {
      status: 502,
      code: 'RUN_FAILED',
      runId,
    })
  }

  if (run.status === 'TIMED_OUT') {
    throw new MonidError('The job source took too long to answer. Try a narrower search.', {
      status: 504,
      code: 'RUN_TIMED_OUT',
      runId,
    })
  }

  if (run.status === 'STOPPED') {
    throw new MonidError('The Monid run was stopped before it finished.', {
      status: 409,
      code: 'RUN_STOPPED',
      runId,
    })
  }

  const providerStatus = Number(run.providerResponse?.httpStatus)
  if (Number.isFinite(providerStatus) && providerStatus >= 400) {
    const detail = providerErrorMessage(run)
    throw new MonidError(
      detail
        ? `The job source rejected the request: ${detail}`
        : `The job source returned HTTP ${providerStatus}.`,
      { status: 502, code: 'PROVIDER_ERROR', runId },
    )
  }

  if (run.status !== 'COMPLETED') {
    throw new MonidError(`Monid run ended in an unexpected state: ${run.status ?? 'unknown'}`, {
      status: 502,
      code: 'UNEXPECTED_RUN_STATE',
      runId,
    })
  }

  return run
}

async function waitForRun(runId: string, key: string): Promise<MonidRunResponse> {
  const startedAt = Date.now()
  while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
    const { data } = await call<MonidRunResponse>(`/v1/runs/${encodeURIComponent(runId)}`, {
      key,
      timeoutMs: 20_000,
    })
    if (data?.status && TERMINAL_STATUSES.has(data.status)) {
      return assertFinishedRun(data)
    }
  }

  throw new MonidError('Monid is still running after two minutes. Try again with fewer pages.', {
    status: 504,
    code: 'POLL_TIMEOUT',
    runId,
  })
}

async function runEndpoint(
  { provider, endpoint, input, maxCost = 0.01, tag }: RunEndpointInput,
  key: string,
): Promise<MonidRunResponse> {
  const { status, data } = await call<MonidRunResponse>('/v1/run', {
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

  if (status === 202) {
    if (!data?.runId) {
      throw new MonidError('Monid accepted the run without a runId.', { status: 502, code: 'EMPTY_RUN' })
    }
    return waitForRun(data.runId, key)
  }
  return assertFinishedRun(data)
}

function normalizeQueryParams(
  input: Record<string, string | number | boolean | null | undefined>,
): Record<string, string | number | boolean> {
  const queryParams: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined || value === null || value === '') continue
    queryParams[key] = typeof value === 'string' ? value.trim() : value
  }
  return queryParams
}

function inferWorkMode(location: string, remoteFilter: RemoteFilter): WorkMode {
  const value = location.toLowerCase()
  if (value.includes('remote')) return 'Remote'
  if (value.includes('hybrid')) return 'Hybrid'
  if (value.includes('on-site') || value.includes('onsite')) return 'On-site'
  if (remoteFilter === 'remote') return 'Remote'
  if (remoteFilter === 'hybrid') return 'Hybrid'
  if (remoteFilter === 'onsite') return 'On-site'
  return 'Not specified'
}

function hashJob(job: RawMonidJob): string {
  const seed = `${job.link || ''}|${job.title || ''}|${job.company || ''}|${job.location || ''}`
  return createHash('sha1').update(seed).digest('hex').slice(0, 12)
}

export function normalizeJob(
  rawInput: unknown,
  options: { remoteFilter?: RemoteFilter } = {},
): Job | null {
  if (!rawInput || typeof rawInput !== 'object') return null
  const raw = rawInput as RawMonidJob
  const remoteFilter = options.remoteFilter ?? 'all'
  const location = String(raw.location || '').trim()

  return {
    id: String(raw.job_id || raw.id || hashJob(raw)),
    title: String(raw.title || 'Untitled role').trim(),
    company: String(raw.company || 'Unknown company').trim(),
    location: location || 'Location not listed',
    url: String(raw.link || raw.url || '').trim(),
    postedAt: raw.posted_at ?? raw.postedAt ?? null,
    description: typeof raw.description === 'string' ? raw.description : null,
    seniority: raw.seniority ?? null,
    employmentType: raw.employment_type ?? raw.employmentType ?? null,
    jobFunction: raw.job_function ?? raw.jobFunction ?? null,
    industries: raw.industries ?? null,
    workMode: inferWorkMode(location, remoteFilter),
    source: 'LinkedIn · Monid',
    fetchedAt: new Date().toISOString(),
  }
}

export async function searchLinkedInJobs({
  query,
  location,
  remote = 'all',
  page = 1,
}: SearchLinkedInJobsInput): Promise<SearchLinkedInJobsResult> {
  const key = requireKey()
  const pageNumber = Number(page) || 1
  const run = await runEndpoint(
    {
      provider: 'litescrape',
      endpoint: '/linkedin/jobs',
      maxCost: 0.01,
      tag: `orbit-search-${pageNumber}`,
      input: {
        queryParams: normalizeQueryParams({
          q: query,
          location,
          page: pageNumber,
          remote,
        }),
      },
    },
    key,
  )

  const output = run.output ?? {}
  const rawJobs = Array.isArray(output.jobs) ? output.jobs : []
  const jobs = rawJobs
    .map((job) => normalizeJob(job, { remoteFilter: remote }))
    .filter((job): job is Job => job !== null)

  return {
    jobs,
    run: {
      runId: run.runId ?? '',
      cost: run.cost ?? null,
      resultCount: jobs.length,
      page: pageNumber,
    },
    pagination: output.pagination ?? null,
    searchParameters: output.search_parameters ?? null,
  }
}

export async function getLinkedInJob(jobId: string): Promise<GetLinkedInJobResult> {
  const key = requireKey()
  const run = await runEndpoint(
    {
      provider: 'litescrape',
      endpoint: '/linkedin/job',
      maxCost: 0.01,
      tag: `orbit-detail-${jobId}`,
      input: { queryParams: { job_id: String(jobId) } },
    },
    key,
  )

  const raw = run.output?.job ?? run.output ?? null
  const job = normalizeJob(raw, { remoteFilter: 'all' })
  return {
    job,
    raw,
    run: {
      runId: run.runId ?? '',
      cost: run.cost ?? null,
    },
  }
}

export const monidJobProvider: JobSearchProvider = {
  isConfigured,
  searchJobs: searchLinkedInJobs,
  getJobDetail: getLinkedInJob,
}
