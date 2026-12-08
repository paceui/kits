import type {
  ApiStatus,
  CommentResponse,
  RedditPost,
  SearchFilters,
  SearchResponse,
} from '@/types/reddit'

export class ApiError extends Error {
  status: number
  code: string
  hint: string

  constructor(message: string, status = 500, code = '', hint = '') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.hint = hint
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, init)
  } catch {
    throw new ApiError('The local server is not responding. Is `npm run dev` still running?', 0, 'OFFLINE')
  }

  const raw = await response.text()
  let data: unknown = null
  if (raw) {
    try {
      data = JSON.parse(raw)
    } catch {
      data = { message: raw.slice(0, 500) }
    }
  }

  if (!response.ok) {
    const payload = data as { message?: string; code?: string; hint?: string } | null
    throw new ApiError(
      payload?.message || `Request failed with ${response.status}.`,
      response.status,
      payload?.code || '',
      payload?.hint || '',
    )
  }

  return data as T
}

export function getStatus(): Promise<ApiStatus> {
  return request<ApiStatus>('/api/status')
}

export function searchReddit(filters: SearchFilters): Promise<SearchResponse> {
  return request<SearchResponse>('/api/reddit/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(filters),
  })
}

export function loadPost(input: { url?: string; id?: string }): Promise<{ post: RedditPost | null }> {
  return request<{ post: RedditPost | null }>('/api/reddit/post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}

export function loadComments(input: { url?: string; id?: string }): Promise<CommentResponse> {
  return request<CommentResponse>('/api/reddit/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}
