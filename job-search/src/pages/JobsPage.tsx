import { JobBoard } from '@/components/jobs/JobBoard'
import { JobSearchBar } from '@/components/jobs/JobSearchBar'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/elements/PageHeader'
import { StatusBanner } from '@/elements/StatusBanner'
import { isPlainLeftClick, type PageRoute } from '@/lib/router'
import type { SearchDraft } from '@/lib/search'
import type { Job } from '@/types/job'

type JobsPageProps = {
  jobs: readonly Job[]
  savedIds: readonly string[]
  draft: SearchDraft
  searching: boolean
  searchError: string
  warnings: readonly string[]
  onDraftChange: (patch: Partial<SearchDraft>) => void
  onSearch: () => void
  onToggleSave: (job: Job) => void
  onNavigate: (next: PageRoute) => void
}

export function JobsPage({
  jobs,
  savedIds,
  draft,
  searching,
  searchError,
  warnings,
  onDraftChange,
  onSearch,
  onToggleSave,
  onNavigate,
}: JobsPageProps) {
  return (
    <div className="page-container">
      <PageHeader
        title="Jobs"
        subtitle="Search roles based on your profile and inspect full listings."
      />

      <JobSearchBar
        draft={draft}
        searching={searching}
        onChange={onDraftChange}
        onSubmit={onSearch}
      />

      <StatusBanner variant="error" message={searchError} />
      {!searchError && warnings.length > 0 && (
        <StatusBanner variant="warn" message={warnings.join(' ')} />
      )}

      <JobBoard
        jobs={jobs}
        savedIds={savedIds}
        loading={searching}
        emptyTitle="No search results yet."
        emptyDescription="Enter a role above and click Search, or fill out your Profile first."
        emptyAction={(
          <Button asChild variant="link">
            <a
              href="/profile"
              onClick={(event) => {
                if (!isPlainLeftClick(event)) return
                event.preventDefault()
                onNavigate('/profile')
              }}
            >
              Edit profile
            </a>
          </Button>
        )}
        onToggleSave={onToggleSave}
      />
    </div>
  )
}
