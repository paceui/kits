'use client'

import Link from 'next/link'
import { Bookmark, Sparkles } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { useRedditWorkspace } from '@/components/RedditWorkspaceProvider'
import { PostBoard } from '@/components/board/PostBoard'
import { PageHeader } from '@/elements/PageHeader'

export function SavedPage() {
  const { savedPosts, savedIds, toggleSave } = useRedditWorkspace()

  return (
    <div className="page-container">
      <PageHeader
        title="Saved threads"
        subtitle="Posts you want to return to, kept in this browser."
      />

      <PostBoard
        posts={savedPosts}
        loading={false}
        savedIds={savedIds}
        onToggleSave={toggleSave}
        emptyTitle="Nothing saved yet."
        emptyDescription="Save a thread from the finder and it will show up here."
        emptyIcon={<Bookmark size={19} />}
        emptyAction={(
          <Button asChild variant="link">
            <Link href="/">
              <Sparkles size={15} /> Find a thread
            </Link>
          </Button>
        )}
      />
    </div>
  )
}
