import type { RedditPost, SavedTopic, SearchFilters, SearchMeta } from '@/types/reddit'

const SAVED_POSTS_KEY = 'redditFinder.savedPosts.v1'
const SAVED_TOPICS_KEY = 'redditFinder.savedTopics.v1'
const LAST_SEARCH_KEY = 'redditFinder.lastSearch.v1'

export type LastSearch = {
  filters: SearchFilters
  posts: RedditPost[]
  meta: SearchMeta | null
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Storage can be unavailable in private windows. The UI still works in memory. */
  }
}

export function readSavedPosts(): RedditPost[] {
  const value = readJson<RedditPost[]>(SAVED_POSTS_KEY, [])
  return Array.isArray(value) ? value.filter((post) => post && post.source !== 'sample') : []
}

export function writeSavedPosts(posts: RedditPost[]): void {
  writeJson(SAVED_POSTS_KEY, posts)
}

export function readSavedTopics(): SavedTopic[] {
  const value = readJson<SavedTopic[]>(SAVED_TOPICS_KEY, [])
  return Array.isArray(value) ? value : []
}

export function writeSavedTopics(topics: SavedTopic[]): void {
  writeJson(SAVED_TOPICS_KEY, topics)
}

export function readLastSearch(): LastSearch | null {
  const value = readJson<LastSearch | null>(LAST_SEARCH_KEY, null)
  if (!value || !Array.isArray(value.posts) || !value.filters) return null
  if (value.meta?.source === 'sample') return null
  const posts = value.posts.filter((post) => post && post.source !== 'sample')
  if (posts.length === 0 && value.posts.length > 0) return null
  return { ...value, posts }
}

export function writeLastSearch(value: LastSearch): void {
  writeJson(LAST_SEARCH_KEY, value)
}
