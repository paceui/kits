import { toast } from 'sonner'
import type { RedditComment, RedditPost } from '@/types/reddit'
import {
  Bookmark,
  BookmarkFilled,
  Copy,
  ExternalLink,
  Loader2Icon,
  MessageMultiple,
  Shield,
  Sparkles,
} from '@/components/icons'
import { compactNumber, readingTime, relativeTime, truncate } from '@/lib/format'

type PostDetailProps = {
  post: RedditPost | null
  saved: boolean
  onToggleSave: () => void
  comments: RedditComment[] | null
  commentsLoading: boolean
  commentsError: string
  onLoadComments: () => void
  demoMode: boolean
}

export function PostDetail({
  post,
  saved,
  onToggleSave,
  comments,
  commentsLoading,
  commentsError,
  onLoadComments,
  demoMode,
}: PostDetailProps) {
  if (!post) {
    return (
      <aside className="detail" aria-label="Thread detail">
        <div className="detail-empty">
          <span className="empty-icon"><MessageMultiple size={20} /></span>
          <h3>Pick a thread</h3>
          <p>Select a post on the left to read its body, check the stats, and load the discussion.</p>
        </div>
      </aside>
    )
  }

  const postUrl = post.permalink || post.url
  const isSample = demoMode || post.source === 'sample'

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(postUrl)
      toast.success('Reddit link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  const ratio = post.upvoteRatio === null ? null : `${Math.round(post.upvoteRatio * 100)}%`
  const age = relativeTime(post.createdAt)

  return (
    <aside className="detail" aria-label="Thread detail">
      <div className="detail-top">
        <span className="detail-label">{isSample ? 'Sample thread' : 'Selected thread'}</span>
        <div className="detail-actions-top">
          <button className="icon-button" onClick={copyLink} aria-label="Copy Reddit link">
            <Copy size={15} />
          </button>
          <a className="icon-button" href={post.permalink} target="_blank" rel="noreferrer" aria-label="Open on Reddit">
            <ExternalLink size={15} />
          </a>
        </div>
      </div>

      <h2 className="detail-title">{post.title}</h2>

      <div className="detail-meta">
        <strong>{post.subreddit}</strong>
        <span>·</span>
        <span>u/{post.author}</span>
        <span>·</span>
        <span>{age}</span>
        {post.flair && <span className="flair">{post.flair}</span>}
        {post.over18 && <span className="flair">NSFW</span>}
      </div>

      <div className="detail-stats">
        <div className="stat"><span>Upvotes</span><strong>{compactNumber(post.score)}</strong></div>
        <div className="stat"><span>Comments</span><strong>{compactNumber(post.commentCount)}</strong></div>
        <div className="stat"><span>Upvoted</span><strong>{ratio || '—'}</strong></div>
        <div className="stat"><span>Read</span><strong>{post.selfText ? readingTime(post.selfText) : 'Link'}</strong></div>
      </div>

      <div className="detail-rule" />

      <p className={`detail-body ${post.selfText ? '' : 'is-link'}`}>
        {post.selfText
          ? truncate(post.selfText, 1400)
          : post.domain
            ? `This is a link post to ${post.domain}. Open it on Reddit to read the source and the discussion.`
            : 'This post has no body text. Open it on Reddit to read the full thread.'}
      </p>

      <div className="detail-cta">
        <a className="primary-btn" href={post.permalink} target="_blank" rel="noreferrer">
          Open on Reddit <ExternalLink size={14} />
        </a>
        <button
          className={`secondary-btn ${saved ? 'is-saved' : ''}`}
          onClick={onToggleSave}
          aria-pressed={saved}
        >
          {saved ? <BookmarkFilled size={14} /> : <Bookmark size={14} />}
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className="detail-section">
        <div className="comments-head">
          <h3>Discussion</h3>
          <span>{compactNumber(post.commentCount)} comments</span>
        </div>

        {commentsError && (
          <div className="banner banner-error" style={{ marginBottom: 8 }}>
            <Shield size={13} />
            <span>{commentsError}</span>
          </div>
        )}

        {commentsLoading && (
          <div className="detail-loading">
            <Loader2Icon size={13} className="spin" /> Loading comments…
          </div>
        )}

        {!commentsLoading && comments === null && (
          <button className="secondary-btn" onClick={onLoadComments} style={{ width: '100%' }}>
            <MessageMultiple size={14} />
            {post.commentCount > 0 ? 'Load comments' : 'Check for comments'}
          </button>
        )}

        {!commentsLoading && comments !== null && comments.length === 0 && (
          <p className="detail-loading">No public comments were returned for this thread.</p>
        )}

        {!commentsLoading && comments !== null && comments.length > 0 && (
          <div className="comment-list">
            {comments.slice(0, 12).map((comment) => (
              <div key={comment.id} className={`comment depth-${comment.depth}`}>
                <div className="comment-author">
                  u/{comment.author}
                  {comment.author === post.author && <span className="comment-op">OP</span>}
                </div>
                <p className="comment-body">{truncate(comment.body, 420)}</p>
                <div className="comment-meta">
                  {compactNumber(comment.score)} points · {relativeTime(comment.createdAt)}
                </div>
              </div>
            ))}
            {comments.length > 12 && (
              <div className="comment-meta" style={{ paddingLeft: 9 }}>
                Showing the first 12 of {comments.length} comments.
              </div>
            )}
          </div>
        )}
      </div>

      {isSample && (
        <p className="detail-loading" style={{ marginTop: 13 }}>
          <Sparkles size={11} /> Sample content, not live Reddit data.
        </p>
      )}
    </aside>
  )
}
