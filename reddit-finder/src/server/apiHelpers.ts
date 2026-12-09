import { NextResponse } from 'next/server'
import { MonidError } from './monid'

export function errorJsonResponse(error: unknown) {
  const status = error instanceof MonidError ? error.status : 500
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  const code = error instanceof MonidError ? error.code : ''
  const hint = error instanceof MonidError ? error.hint : ''

  return NextResponse.json({ message, code, hint }, { status })
}

export function cleanPostInput(body: Record<string, unknown> | null | undefined): {
  url?: string
  id?: string
} | null {
  const url = String(body?.url || '').trim()
  const id = String(body?.id || '').trim()
  if (!url && !id) return null
  if (url && !/^https?:\/\//i.test(url)) return null
  if (url.length > 2_000 || id.length > 300) return null
  return { url: url || undefined, id: id || undefined }
}
