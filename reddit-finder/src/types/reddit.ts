export type SortOption = 'relevance' | 'hot' | 'top' | 'new' | 'comments'

export type TimeOption = 'hour' | 'day' | 'week' | 'month' | 'year' | 'all'

export type RedditPost = {
  id: string
  title: string
  subreddit: string
  author: string
  score: number
  commentCount: number
  url: string
  permalink: string
  selfText: string
  createdAt: string | null
  flair: string | null
  upvoteRatio: number | null
  isSelf: boolean
  over18: boolean
  thumbnail: string | null
  domain: string | null
  source: 'monid' | 'sample'
}

export type RedditComment = {
  id: string
  author: string
  body: string
  score: number
  createdAt: string | null
  depth: number
  isOp: boolean
}

export type SearchFilters = {
  topic: string
  subreddit: string
  sort: SortOption
  time: TimeOption
}

export type SearchMeta = {
  query: string
  subreddit: string
  sort: SortOption
  time: TimeOption
  resultCount: number
  fetchedAt: string
  runId: string
  cost: number
  source: 'monid' | 'sample'
}

export type SearchResponse = {
  posts: RedditPost[]
  meta: SearchMeta
  warnings: string[]
}

export type SavedTopic = {
  id: string
  topic: string
  subreddit: string
  sort: SortOption
  time: TimeOption
  createdAt: string
  lastRunAt: string | null
}

export type ApiStatus = {
  configured: boolean
  apiBase: string
  node: string
  local: boolean
  provider: string
  endpoints: {
    search: string
    post: string
    comments: string
  }
}

export type CommentResponse = {
  comments: RedditComment[]
  post: RedditPost | null
}
