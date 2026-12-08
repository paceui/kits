export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly hint: string

  constructor(message: string, status = 500, code = '', hint = '') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.hint = hint
  }
}

export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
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
      data = JSON.parse(raw) as unknown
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
