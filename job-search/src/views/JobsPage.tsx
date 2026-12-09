'use client'

import Link from 'next/link'
import { JobBoard } from '@/components/jobs/JobBoard'
import { JobSearchBar } from '@/components/jobs/JobSearchBar'
import { useJobWorkspace } from '@/components/JobWorkspaceProvider'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/elements/PageHeader'
import { StatusBanner } from '@/elements/StatusBanner'

export function JobsPage() {
  const {
    jobs,
    savedIds,
    draft,
    searching,
    searchError,
    warnings,
    patchDraft,
    handleRunSearch,
    toggleSave,
    prepareNavigation,
  } = useJobWorkspace()

  return (
    <div className="page-container">
      <PageHeader
        title="Jobs"
        subtitle="Search roles based on your profile and inspect full listings."
      />

      <JobSearchBar
        draft={draft}
        searching={searching}
        onChange={patchDraft}
        onSubmit={handleRunSearch}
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
            <Link href="/profile" onClick={() => prepareNavigation('/profile')}>
              Edit profile
            </Link>
          </Button>
        )}
        onToggleSave={toggleSave}
      />
    </div>
  )
}
