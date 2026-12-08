import type { RedditComment, RedditPost } from '@/types/reddit'
import { Bookmark, Search, Sparkles } from '@/components/icons'
import { PostCard } from './PostCard'
import { PostDetail } from './PostDetail'
import { EmptyState } from './EmptyState'

type SavedViewProps = {
  posts: RedditPost[]
  selectedPost: RedditPost | null
  selectedId: string | null
  onSelect: (post: RedditPost) => void
  savedIds: string[]
  onToggleSave: (post: RedditPost) => void
  onGoFind: () => void
  comments: RedditComment[] | null
  commentsLoading: boolean
  commentsError: string
  onLoadComments: () => void
  demoMode: boolean
}

export function SavedView({
  posts,
  selectedPost,
  selectedId,
  onSelect,
  savedIds,
  onToggleSave,
  onGoFind,
  comments,
  commentsLoading,
  commentsError,
  onLoadComments,
  demoMode,
}: SavedViewProps) {
  return (
    <div className="animate-in">
      <div className="hero">
        <div>
          <div className="eyebrow"><Bookmark size={12} /> Your shortlist</div>
          <h1>Saved threads<span style={{ color: 'var(--tertiary)' }}>.</span></h1>
          <p>Posts you want to return to, kept in this browser.</p>
        </div>
        <div className="hero-side">
          <span>Saved locally</span>
          <strong>{posts.length} threads</strong>
          <span>Source</span>
          <strong>{demoMode ? 'Sample data' : posts.some((post) => post.source === 'sample') ? 'Live + sample' : 'Live Reddit'}</strong>
        </div>
      </div>

      <div className="section-head" style={{ paddingTop: 6 }}>
        <div className="section-title">
          <h2>Shortlist</h2>
          {posts.length > 0 && <span className="section-count">{posts.length}</span>}
        </div>
        <div className="section-tools">
          <button className="secondary-btn" onClick={onGoFind}>
            <Search size={13} /> Find more
          </button>
        </div>
      </div>

      <div className="results-layout">
        {posts.length === 0 ? (
          <EmptyState
            icon={<Bookmark size={19} />}
            title="Nothing saved yet"
            description="Save a thread from the finder and it will show up here."
            actions={
              <button className="primary-btn" style={{ flex: '0 0 auto', padding: '0 13px' }} onClick={onGoFind}>
                <Sparkles size={13} /> Find a thread
              </button>
            }
          />
        ) : (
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
        )}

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
