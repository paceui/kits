'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { RedditPost } from '@/types/reddit'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EmptyState } from '@/components/EmptyState'
import { PostCard } from '@/components/PostCard'
import { PostDetail } from '@/components/PostDetail'
import { SkeletonList } from '@/components/SkeletonList'
import { useRedditWorkspace } from '@/components/RedditWorkspaceProvider'

type BoardSort = 'relevance' | 'top' | 'new' | 'comments'

const SORT_OPTIONS: ReadonlyArray<{ value: BoardSort; label: string }> = [
  { value: 'relevance', label: 'Best match' },
  { value: 'top', label: 'Top score' },
  { value: 'new', label: 'Newest' },
  { value: 'comments', label: 'Most comments' },
]

type PostBoardProps = {
  posts: readonly RedditPost[]
  loading: boolean
  emptyTitle: string
  emptyDescription: string
  emptyIcon: ReactNode
  emptyAction?: ReactNode
  savedIds: readonly string[]
  onToggleSave: (post: RedditPost) => void
}

export function PostBoard({
  posts,
  loading,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  savedIds,
  onToggleSave,
}: PostBoardProps) {
  const {
    commentsByPost,
    commentsLoading,
    commentsError,
    loadPostComments,
    loadPostDetail,
  } = useRedditWorkspace()

  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<BoardSort>('relevance')
  const [selectedId, setSelectedId] = useState('')

  const visiblePosts = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const matches = posts.filter((post) => {
      if (tokens.length === 0) return true
      const haystack = [post.title, post.selfText, post.subreddit, post.author, post.flair]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return tokens.every((token) => haystack.includes(token))
    })
    const copy = [...matches]
    if (sort === 'top') copy.sort((a, b) => b.score - a.score)
    if (sort === 'new') {
      copy.sort((a, b) => {
        const aTime = a.createdAt ? Date.parse(a.createdAt) : 0
        const bTime = b.createdAt ? Date.parse(b.createdAt) : 0
        return bTime - aTime
      })
    }
    if (sort === 'comments') copy.sort((a, b) => b.commentCount - a.commentCount)
    return copy
  }, [posts, query, sort])

  const selectedPost = useMemo(
    () => visiblePosts.find((post) => post.id === selectedId) ?? visiblePosts[0] ?? null,
    [selectedId, visiblePosts],
  )

  useEffect(() => {
    if (selectedPost) void loadPostDetail(selectedPost)
  }, [selectedPost, loadPostDetail])

  function handleSelect(post: RedditPost) {
    setSelectedId(post.id)
    if (window.matchMedia('(max-width: 720px)').matches) {
      window.setTimeout(() => {
        document.querySelector('.detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }

  const hasPosts = posts.length > 0
  const isFiltered = Boolean(query.trim()) || sort !== 'relevance'

  return (
    <>
      <div className="results-bar">
        <div className="results-title">
          <Badge className="bg-tertiary text-tertiary-foreground tabular-nums">{visiblePosts.length}</Badge>
          <span className="results-sub">
            {visiblePosts.length === 1 ? 'thread' : 'threads'}
            {isFiltered ? ' matching filters' : ''}
          </span>
        </div>
        <div className="results-actions">
          {hasPosts && (
            <Input
              className="w-44"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter results…"
              aria-label="Filter results"
            />
          )}
          {hasPosts && (
            <Select value={sort} onValueChange={(value) => setSort(value as BoardSort)}>
              <SelectTrigger className="w-36 bg-card" aria-label="Sort results">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {loading ? (
        <div className="results-layout" aria-busy="true" aria-label="Searching Reddit">
          <SkeletonList count={4} />
          <div className="detail-panel" data-slot="card">
            <div className="flex flex-col gap-6 rounded-xl border bg-card text-card-foreground py-5">
              <div className="px-5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-4 h-6 w-64" />
                <Skeleton className="mt-3 h-3 w-44" />
                <Separator className="my-4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="mt-2 h-3 w-11/12" />
                <Skeleton className="mt-2 h-3 w-4/5" />
              </div>
            </div>
          </div>
        </div>
      ) : visiblePosts.length === 0 ? (
        hasPosts ? (
          <EmptyState
            icon={emptyIcon}
            title="No threads matched your filters."
            description="Clear the filter or try another phrase."
            actions={(
              <Button type="button" variant="link" onClick={() => { setQuery(''); setSort('relevance') }}>
                Clear filters
              </Button>
            )}
          />
        ) : (
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            actions={emptyAction}
          />
        )
      ) : (
        <div className="results-layout">
          <section className="post-list" aria-label="Reddit posts" aria-live="polite">
            {visiblePosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                selected={selectedPost?.id === post.id}
                saved={savedIds.includes(post.id)}
                onSelect={() => handleSelect(post)}
                onToggleSave={() => onToggleSave(post)}
              />
            ))}
          </section>

          {selectedPost && (
            <PostDetail
              post={selectedPost}
              saved={savedIds.includes(selectedPost.id)}
              onToggleSave={() => onToggleSave(selectedPost)}
              comments={commentsByPost[selectedPost.id] ?? null}
              commentsLoading={Boolean(commentsLoading[selectedPost.id])}
              commentsError={commentsError[selectedPost.id] || ''}
              onLoadComments={() => { void loadPostComments(selectedPost) }}
            />
          )}
        </div>
      )}
    </>
  )
}
