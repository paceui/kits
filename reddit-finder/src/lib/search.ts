import type { RedditPost, SearchFilters, SortOption } from '@/types/reddit'

export function filterDemoPosts(filters: SearchFilters, posts: RedditPost[]): RedditPost[] {
  const tokens = filters.topic
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 1)
  const subreddit = filters.subreddit.trim().toLowerCase().replace(/^r\//, '')

  let matches = posts.filter((post) => {
    if (subreddit && post.subreddit.toLowerCase().replace(/^r\//, '') !== subreddit) return false
    if (tokens.length === 0) return true
    const haystack = [post.title, post.selfText, post.subreddit, post.author, post.flair]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return tokens.every((token) => haystack.includes(token))
  })

  if (matches.length === 0) matches = posts
  return sortPosts(matches, filters.sort)
}

export function sortPosts(posts: RedditPost[], sort: SortOption): RedditPost[] {
  const copy = [...posts]
  if (sort === 'new') {
    return copy.sort((left, right) => {
      const a = left.createdAt ? Date.parse(left.createdAt) : 0
      const b = right.createdAt ? Date.parse(right.createdAt) : 0
      return b - a
    })
  }
  if (sort === 'top' || sort === 'hot') {
    return copy.sort((left, right) => right.score - left.score)
  }
  if (sort === 'comments') {
    return copy.sort((left, right) => right.commentCount - left.commentCount)
  }
  return copy
}

export function applyMinScore(posts: RedditPost[], minScore: number): RedditPost[] {
  if (minScore <= 0) return posts
  return posts.filter((post) => post.score >= minScore)
}
