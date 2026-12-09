export function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}m`
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}k`
  return String(Math.round(value))
}

export function relativeTime(value: string | null): string {
  if (!value) return 'unknown time'
  const timestamp = Date.parse(value)
  if (!Number.isFinite(timestamp)) return 'unknown time'

  const diff = Date.now() - timestamp
  if (diff < 0) return 'just now'
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo ago`
  const years = Math.floor(months / 12)
  return `${years}y ago`
}

export function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function truncate(value: string, length: number): string {
  if (value.length <= length) return value
  return `${value.slice(0, length).trimEnd()}…`
}

export function stripMarkdown(value: string): string {
  return value
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function readingTime(body: string): string {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  if (words === 0) return 'Link post'
  const minutes = Math.max(1, Math.round(words / 220))
  return `${minutes} min read`
}

export function sortLabel(sort: string): string {
  switch (sort) {
    case 'hot':
      return 'Hot'
    case 'top':
      return 'Top'
    case 'new':
      return 'New'
    case 'comments':
      return 'Most comments'
    default:
      return 'Relevance'
  }
}

export function timeLabel(time: string): string {
  switch (time) {
    case 'hour':
      return 'Past hour'
    case 'day':
      return 'Past 24 hours'
    case 'week':
      return 'Past week'
    case 'month':
      return 'Past month'
    case 'year':
      return 'Past year'
    default:
      return 'All time'
  }
}
