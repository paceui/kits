import { NextResponse } from 'next/server'
import { MonidError } from './monid'

export function errorJsonResponse(error: unknown) {
  const status = error instanceof MonidError ? error.status : 500
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  const code = error instanceof MonidError ? error.code : ''
  const hint = error instanceof MonidError ? error.hint : ''

  return NextResponse.json({ message, code, hint }, { status })
}
