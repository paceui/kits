import { NextResponse } from 'next/server'
import { isMockMode } from '@/server/config'
import { monidJobProvider } from '@/server/monid'
import type { ApiStatus } from '@/types/job'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const payload: ApiStatus = {
    configured: monidJobProvider.isConfigured(),
    mock: isMockMode(),
    node: process.version,
    local: true,
  }
  return NextResponse.json(payload)
}
