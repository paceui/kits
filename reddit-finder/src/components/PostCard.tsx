'use client'

import type { RedditPost } from '@/types/reddit'
import { Bookmark, BookmarkFilled, Comment, Link } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { compactNumber, relativeTime, stripMarkdown, truncate } from '@/lib/format'

type PostCardProps = {
  post: RedditPost
  selected: boolean
  saved: boolean
  onSelect: () => void
  onToggleSave: () => void
}

export function PostCard({ post, selected, saved, onSelect, onToggleSave }: PostCardProps) {
  const excerpt = post.selfText
    ? truncate(stripMarkdown(post.selfText), 190)
    : post.domain
      ? `Link post · ${post.domain}`
      : 'Open this thread on Reddit.'

  return (
    <Card
      className={`relative cursor-pointer gap-2.5 py-3.5 transition-colors ${selected ? 'border-[#8e9289] bg-[#f8f8f6]' : 'hover:border-[#c6c8c0] hover:bg-[#fafaf9]'}`}
    >
      <CardContent className="px-4">
        <Button
          type="button"
          variant="ghost"
          className="h-auto w-full justify-start items-start gap-3 p-0 text-left font-normal whitespace-normal hover:bg-transparent active:scale-100 after:absolute after:inset-0 after:content-['']"
          onClick={onSelect}
          aria-pressed={selected}
        >
          <span className="score-mark" aria-label={`${post.score} upvotes`}>
            {compactNumber(post.score)}
          </span>
          <div className="post-copy">
            <div className="company-line">
              <span>{post.subreddit}</span>
              <span className="company-separator">·</span>
              <span className="post-author">u/{post.author}</span>
              <span className="company-separator">·</span>
              <span className="post-time">{relativeTime(post.createdAt)}</span>
            </div>
            <h3>{post.title}</h3>
            <p className="post-excerpt">{excerpt}</p>
            <div className="post-meta">
              <span><Comment size={13} />{compactNumber(post.commentCount)} comments</span>
              {!post.selfText && post.domain && (
                <><span className="meta-dot">·</span><span><Link size={12} />{post.domain}</span></>
              )}
            </div>
          </div>
        </Button>
        <div className="card-bottom">
          <div className="tag-row">
            {post.flair && <span className="flair">{post.flair}</span>}
            {post.over18 && <Badge variant="secondary" className="rounded-[4px] flair-warn">NSFW</Badge>}
          </div>
          <Button
            type="button"
            variant={saved ? 'secondary' : 'ghost'}
            size="icon-sm"
            className={`relative z-10 ${saved ? 'text-foreground' : 'text-muted-foreground'}`}
            onClick={onToggleSave}
            aria-label={saved ? `Remove ${post.title} from saved threads` : `Save ${post.title}`}
            aria-pressed={saved}
          >
            {saved ? <BookmarkFilled size={16} /> : <Bookmark size={16} />}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
