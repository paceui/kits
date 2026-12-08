import { JobBoard } from '@/components/jobs/JobBoard'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/elements/PageHeader'
import { isPlainLeftClick, type PageRoute } from '@/lib/router'
import type { Job } from '@/types/job'

type SavedPageProps = {
  jobs: readonly Job[]
  savedIds: readonly string[]
  onToggleSave: (job: Job) => void
  onNavigate: (next: PageRoute) => void
}

export function SavedPage({ jobs, savedIds, onToggleSave, onNavigate }: SavedPageProps) {
  return (
    <div className="page-container">
      <PageHeader
        title="Saved jobs"
        subtitle="Bookmarked listings saved in this browser."
      />

      <JobBoard
        jobs={jobs}
        savedIds={savedIds}
        emptyTitle="No saved jobs yet."
        emptyDescription="Bookmark any job from the Jobs page to keep it here."
        emptyAction={(
          <Button asChild variant="link">
            <a
              href="/jobs"
              onClick={(event) => {
                if (!isPlainLeftClick(event)) return
                event.preventDefault()
                onNavigate('/jobs')
              }}
            >
              Browse jobs
            </a>
          </Button>
        )}
        onToggleSave={onToggleSave}
      />
    </div>
  )
}
