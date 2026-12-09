import { NextResponse } from 'next/server'
import { errorJsonResponse } from '@/server/apiHelpers'
import { monidJobProvider } from '@/server/monid'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 16 * 1024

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

  const jobId = String(body.jobId ?? '').replace(/\D/g, '')
  if (!jobId) {
    return NextResponse.json({ message: 'A numeric LinkedIn job id is required.' }, { status: 400 })
  }

  try {
    const result = await monidJobProvider.getJobDetail(jobId)
    return NextResponse.json(result)
  } catch (error) {
    return errorJsonResponse(error)
  }
}
