import type { RedditPost, SavedTopic, SearchFilters, SearchMeta } from '@/types/reddit'

const SAVED_POSTS_KEY = 'threadline.savedPosts.v1'
const SAVED_TOPICS_KEY = 'threadline.savedTopics.v1'
const LAST_SEARCH_KEY = 'threadline.lastSearch.v1'
const DEMO_KEY = 'threadline.demo.v1'

export type LastSearch = {
  filters: SearchFilters
  posts: RedditPost[]
  meta: SearchMeta | null
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Storage can be unavailable in private windows. The UI still works in memory. */
  }
}

export function readSavedPosts(): RedditPost[] {
  const value = readJson<RedditPost[]>(SAVED_POSTS_KEY, [])
  return Array.isArray(value) ? value : []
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
  return value
}

export function writeLastSearch(value: LastSearch): void {
  writeJson(LAST_SEARCH_KEY, value)
}

export function readDemoMode(): boolean {
  try {
    return window.localStorage.getItem(DEMO_KEY) === '1'
  } catch {
    return false
  }
}

export function writeDemoMode(value: boolean): void {
  try {
    window.localStorage.setItem(DEMO_KEY, value ? '1' : '0')
  } catch {
    /* optional */
  }
}
