'use client'

import Link from 'next/link'
import { JobBoard } from '@/components/jobs/JobBoard'
import { useJobWorkspace } from '@/components/JobWorkspaceProvider'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/elements/PageHeader'

export function SavedPage() {
  const { savedJobs, savedIds, toggleSave, prepareNavigation } = useJobWorkspace()

  return (
    <div className="page-container">
      <PageHeader
        title="Saved jobs"
        subtitle="Bookmarked listings saved in this browser."
      />

      <JobBoard
        jobs={savedJobs}
        savedIds={savedIds}
        emptyTitle="No saved jobs yet."
        emptyDescription="Bookmark any job from the Jobs page to keep it here."
        emptyAction={(
          <Button asChild variant="link">
            <Link href="/jobs" onClick={() => prepareNavigation('/jobs')}>
              Browse jobs
            </Link>
          </Button>
        )}
        onToggleSave={toggleSave}
      />
    </div>
  )
}
