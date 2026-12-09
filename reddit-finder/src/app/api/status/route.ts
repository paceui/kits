import { NextResponse } from 'next/server'
import { apiBaseUrl, isConfigured, redditConfig } from '@/server/monid'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const config = redditConfig()
  return NextResponse.json({
    configured: isConfigured(),
    apiBase: apiBaseUrl(),
    node: process.version,
    local: true,
    provider: config.provider,
    endpoints: {
      search: config.search,
      post: config.post,
      comments: config.comments,
    },
  })
}
