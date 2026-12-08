import type { RedditPost } from '@/types/reddit'
import { Bookmark, BookmarkFilled, Comment, Link } from '@/components/icons'
import { compactNumber, relativeTime, truncate } from '@/lib/format'

type PostCardProps = {
  post: RedditPost
  selected: boolean
  saved: boolean
  onSelect: () => void
  onToggleSave: () => void
}

export function PostCard({ post, selected, saved, onSelect, onToggleSave }: PostCardProps) {
  const excerpt = post.selfText
    ? truncate(post.selfText.replace(/\s+/g, ' '), 190)
    : post.domain
      ? `Link post · ${post.domain}`
      : 'Open this thread on Reddit.'

  return (
    <article
      className={`post-card ${selected ? 'selected' : ''}`}
      onClick={onSelect}
    >
      <div className="vote-col" aria-label={`${post.score} upvotes`}>
        <span className="vote-arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5 5 12h4v7h6v-7h4L12 5Z" fill="currentColor" /></svg></span>
        <span className="vote-score">{compactNumber(post.score)}</span>
      </div>

      <div className="post-main">
        <div className="post-topline">
          <span className="subreddit">{post.subreddit}</span>
          <span className="post-sep">·</span>
          <span className="post-author">u/{post.author}</span>
          <span className="post-sep">·</span>
          <span className="post-time">{relativeTime(post.createdAt)}</span>
        </div>

        <h3 className="post-title">
          <button type="button" onClick={onSelect}>{post.title}</button>
        </h3>

        <p className="post-excerpt">{excerpt}</p>

        <div className="post-footer">
          {post.flair && <span className="flair">{post.flair}</span>}
          <span className="comment-pill"><Comment size={12} /> {compactNumber(post.commentCount)} comments</span>
          {!post.selfText && post.domain && <span className="comment-pill"><Link size={11} /> {post.domain}</span>}
          <button
            type="button"
            className={`save-btn ${saved ? 'is-saved' : ''}`}
            onClick={(event) => {
              event.stopPropagation()
              onToggleSave()
            }}
            aria-label={saved ? `Remove ${post.title} from saved threads` : `Save ${post.title}`}
            aria-pressed={saved}
          >
            {saved ? <BookmarkFilled size={15} /> : <Bookmark size={15} />}
          </button>
        </div>
      </div>
    </article>
  )
}
