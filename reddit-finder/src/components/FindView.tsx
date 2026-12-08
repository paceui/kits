import type { ReactNode } from 'react'
import type { RedditComment, RedditPost, SearchFilters, SearchMeta } from '@/types/reddit'
import { Loader2Icon, MessageMultiple, OctagonXIcon, Search, Sparkles } from '@/components/icons'
import { sortLabel, timeLabel } from '@/lib/format'
import { SearchPanel } from './SearchPanel'
import { PostCard } from './PostCard'
import { PostDetail } from './PostDetail'
import { EmptyState } from './EmptyState'
import { SkeletonList } from './SkeletonList'

type FindViewProps = {
  filters: SearchFilters
  onFiltersChange: (patch: Partial<SearchFilters>) => void
  onSearch: () => void
  searching: boolean
  searchError: string
  warnings: string[]
  posts: RedditPost[]
  meta: SearchMeta | null
  demoMode: boolean
  selectedPost: RedditPost | null
  selectedId: string | null
  onSelect: (post: RedditPost) => void
  savedIds: string[]
  onToggleSave: (post: RedditPost) => void
  onBrowseSample: () => void
  comments: RedditComment[] | null
  commentsLoading: boolean
  commentsError: string
  onLoadComments: () => void
}

export function FindView({
  filters,
  onFiltersChange,
  onSearch,
  searching,
  searchError,
  warnings,
  posts,
  meta,
  demoMode,
  selectedPost,
  selectedId,
  onSelect,
  savedIds,
  onToggleSave,
  onBrowseSample,
  comments,
  commentsLoading,
  commentsError,
  onLoadComments,
}: FindViewProps) {
  const hasSearch = Boolean(meta)
  const empty = !searching && posts.length === 0

  let list: ReactNode
  if (searching) {
    list = <SkeletonList count={4} />
  } else if (posts.length === 0) {
    list = (
      <EmptyState
        icon={<Search size={19} />}
        title={hasSearch ? 'No threads matched' : 'Start with a topic'}
        description={
          hasSearch
            ? 'Try a broader phrase, remove the subreddit, or widen the time window.'
            : 'Type a topic above to pull the Reddit posts worth opening.'
        }
        actions={
          <>
            <button className="primary-btn" style={{ flex: '0 0 auto', padding: '0 13px' }} onClick={onSearch}>
              <Search size={13} /> Search again
            </button>
            <button className="secondary-btn" onClick={onBrowseSample}>
              <Sparkles size={13} /> Browse sample threads
            </button>
          </>
        }
      />
    )
  } else {
    list = (
      <div className="post-list">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            selected={post.id === selectedId}
            saved={savedIds.includes(post.id)}
            onSelect={() => onSelect(post)}
            onToggleSave={() => onToggleSave(post)}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="animate-in">
      <div className="hero">
        <div>
          <div className="eyebrow"><MessageMultiple size={12} /> Reddit post finder</div>
          <h1>What is Reddit saying about <em>your topic?</em></h1>
          <p>Search public posts, keep a shortlist of threads.</p>
        </div>
        <div className="hero-side">
          <span>Source</span>
          <strong>{demoMode ? 'Sample board' : 'Live Reddit'}</strong>
          <span>Saved locally</span>
          <strong>{savedIds.length} threads</strong>
        </div>
      </div>

      <SearchPanel
        filters={filters}
        onChange={onFiltersChange}
        onSubmit={onSearch}
        searching={searching}
        demoMode={demoMode}
        showSuggestions={!hasSearch || empty}
      />

      {searchError && (
        <div className="banner banner-error" style={{ marginTop: 12, marginBottom: 0 }}>
          <OctagonXIcon size={14} />
          <span>{searchError}</span>
        </div>
      )}

      {warnings.map((warning) => (
        <div className="banner banner-warn" style={{ marginTop: 8, marginBottom: 0 }} key={warning}>
          <OctagonXIcon size={14} />
          <span>{warning}</span>
        </div>
      ))}

      <div className="section-head">
        <div className="section-title">
          <h2>{hasSearch ? 'Threads' : 'Latest search'}</h2>
          {posts.length > 0 && <span className="section-count">{posts.length}</span>}
          {meta && <span className="section-sub">{sortLabel(meta.sort)} · {timeLabel(meta.time)}{meta.subreddit ? ` · r/${meta.subreddit}` : ''}</span>}
        </div>
        <div className="section-tools">
          {searching && <span className="section-sub"><Loader2Icon size={11} className="spin" /> searching</span>}
        </div>
      </div>

      <div className="results-layout">
        {list}
        <PostDetail
          post={selectedPost}
          saved={selectedPost ? savedIds.includes(selectedPost.id) : false}
          onToggleSave={() => { if (selectedPost) onToggleSave(selectedPost) }}
          comments={comments}
          commentsLoading={commentsLoading}
          commentsError={commentsError}
          onLoadComments={onLoadComments}
          demoMode={demoMode}
        />
      </div>
    </div>
  )
}
