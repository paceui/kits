'use client'

import { Search } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { useRedditWorkspace } from '@/components/RedditWorkspaceProvider'
import { PostBoard } from '@/components/board/PostBoard'
import { SearchPanel } from '@/components/SearchPanel'
import { PageHeader } from '@/elements/PageHeader'
import { StatusBanner } from '@/elements/StatusBanner'

export function FindPage() {
  const {
    filters,
    patchFilters,
    posts,
    searching,
    searchError,
    warnings,
    runSearch,
    savedIds,
    toggleSave,
  } = useRedditWorkspace()

  return (
    <div className="page-container">
      <PageHeader
        title="Find posts"
        subtitle="Search public Reddit posts by topic and read the discussion."
        actions={<Badge variant="secondary">Live Reddit</Badge>}
      />

      <SearchPanel
        filters={filters}
        searching={searching}
        onChange={patchFilters}
        onSubmit={() => runSearch()}
      />

      <StatusBanner variant="error" message={searchError} />
      {!searchError && warnings.length > 0 && (
        <StatusBanner variant="warn" message={warnings.join(' ')} />
      )}

      <PostBoard
        posts={posts}
        loading={searching}
        savedIds={savedIds}
        onToggleSave={toggleSave}
        emptyTitle="No threads yet."
        emptyDescription="Enter a topic above and click Find posts to search live Reddit."
        emptyIcon={<Search size={19} />}
      />
    </div>
  )
}
