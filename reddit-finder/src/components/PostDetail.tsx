'use client'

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
import { MarkdownContent } from '@/components/MarkdownContent'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { compactNumber, readingTime, relativeTime, truncate } from '@/lib/format'

type PostDetailProps = {
  post: RedditPost | null
  saved: boolean
  onToggleSave: () => void
  comments: RedditComment[] | null
  commentsLoading: boolean
  commentsError: string
  onLoadComments: () => void
}

export function PostDetail({
  post,
  saved,
  onToggleSave,
  comments,
  commentsLoading,
  commentsError,
  onLoadComments,
}: PostDetailProps) {
  if (!post) {
    return (
      <Card className="detail-panel border-dashed py-10" aria-label="Thread detail">
        <CardContent className="flex flex-col items-center justify-center px-5 text-center">
          <span className="empty-icon"><MessageMultiple size={20} /></span>
          <h3 className="text-base font-semibold text-foreground mb-1.5">Pick a thread</h3>
          <p className="max-w-xs text-sm text-muted-foreground mb-0">
            Select a post on the left to read its body, check the stats, and load the discussion.
          </p>
        </CardContent>
      </Card>
    )
  }

  const postUrl = post.permalink || post.url
  const isSample = post.source === 'sample'

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(postUrl)
      toast.success('Reddit link copied')
    } catch {
      toast.error('Could not copy the link')
    }
  }

  const ratio = post.upvoteRatio === null ? null : `${Math.round(post.upvoteRatio * 100)}%`

  return (
    <Card className="detail-panel py-5" aria-label={`${post.subreddit} thread: ${post.title}`}>
      <CardContent className="px-5">
        <div className="detail-company">
          <span className="score-mark score-mark-large" aria-label={`${post.score} upvotes`}>
            {compactNumber(post.score)}
          </span>
          <div className="detail-company-text">
            <strong>{post.subreddit}</strong>
            <small>u/{post.author}</small>
          </div>
          <span className="detail-posted">{relativeTime(post.createdAt)}</span>
        </div>

        <h2 className="mb-2 text-xl font-bold leading-snug text-foreground">{post.title}</h2>

        <div className="detail-meta">
          {post.flair && <span className="flair">{post.flair}</span>}
          {post.over18 && <Badge variant="secondary" className="rounded-[4px] flair-warn">NSFW</Badge>}
          <span>{isSample ? 'Sample thread' : 'Public post'}</span>
        </div>

        <div className="detail-actions">
          <Button asChild className="flex-1">
            <a href={post.permalink} target="_blank" rel="noreferrer">
              Open on Reddit <ExternalLink size={15} />
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={copyLink}
            aria-label="Copy Reddit link"
          >
            <Copy size={16} />
          </Button>
          <Button
            type="button"
            variant={saved ? 'secondary' : 'outline'}
            size="icon"
            className={saved ? 'border border-[#c5c7bf] text-foreground' : ''}
            onClick={onToggleSave}
            aria-label={saved ? 'Remove from saved threads' : 'Save thread'}
            aria-pressed={saved}
          >
            {saved ? <BookmarkFilled size={16} /> : <Bookmark size={16} />}
          </Button>
        </div>

        <div className="detail-stats">
          <div className="stat"><span>Upvotes</span><strong>{compactNumber(post.score)}</strong></div>
          <div className="stat"><span>Comments</span><strong>{compactNumber(post.commentCount)}</strong></div>
          <div className="stat"><span>Upvoted</span><strong>{ratio || '-'}</strong></div>
          <div className="stat"><span>Read</span><strong>{post.selfText ? readingTime(post.selfText) : 'Link'}</strong></div>
        </div>

        <Separator className="my-4" />

        <div className="description-head">
          <h3 className="about-heading">Post</h3>
          {isSample && <span className="detail-loading"><Sparkles size={12} /> Sample content</span>}
        </div>
        <div className={`detail-body detail-scroll ${post.selfText ? '' : 'is-link'}`}>
          {post.selfText ? (
            <MarkdownContent content={truncate(post.selfText, 1400)} />
          ) : (
            <p className="m-0">
              {post.domain
                ? `This is a link post to ${post.domain}. Open it on Reddit to read the source and the discussion.`
                : 'This post has no body text. Open it on Reddit to read the full thread.'}
            </p>
          )}
        </div>

        <Separator className="my-4" />

        <div>
          <div className="comments-head">
            <h3>Discussion</h3>
            <span>{compactNumber(post.commentCount)} comments</span>
          </div>

          {commentsError && (
            <div className="banner banner-error compact">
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
            <Button variant="outline" className="w-full" onClick={onLoadComments}>
              <MessageMultiple size={15} />
              {post.commentCount > 0 ? 'Load comments' : 'Check for comments'}
            </Button>
          )}

          {!commentsLoading && comments !== null && comments.length === 0 && (
            <p className="detail-loading mb-0">No public comments were returned for this thread.</p>
          )}

          {!commentsLoading && comments !== null && comments.length > 0 && (
            <div className="comment-list">
              {comments.slice(0, 12).map((comment) => (
                <div key={comment.id} className={`comment depth-${comment.depth}`}>
                  <div className="comment-author">
                    u/{comment.author}
                    {comment.author === post.author && <span className="comment-op">OP</span>}
                  </div>
                  <div className="comment-body">
                    <MarkdownContent content={truncate(comment.body, 420)} />
                  </div>
                  <div className="comment-meta">
                    {compactNumber(comment.score)} points · {relativeTime(comment.createdAt)}
                  </div>
                </div>
              ))}
              {comments.length > 12 && (
                <div className="comment-meta" style={{ paddingLeft: 10 }}>
                  Showing the first 12 of {comments.length} comments.
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
