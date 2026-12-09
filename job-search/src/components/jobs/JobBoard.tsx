'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { EmptyStateCard } from '@/elements/EmptyStateCard'
import { useJobDetail } from '@/hooks/useJobDetail'
import { filterAndSortJobs } from '@/lib/search'
import type { Job, RemoteFilter } from '@/types/job'
import { JobCard } from './JobCard'
import { JobDetailPanel } from './JobDetailPanel'
import { ResultsSkeleton } from './ResultsSkeleton'
import { ResultsToolbar } from './ResultsToolbar'

type JobBoardProps = {
  jobs: readonly Job[]
  savedIds: readonly string[]
  loading?: boolean
  emptyTitle: string
  emptyDescription: string
  emptyAction?: ReactNode
  onToggleSave: (job: Job) => void
}

export function JobBoard({
  jobs,
  savedIds,
  loading = false,
  emptyTitle,
  emptyDescription,
  emptyAction,
  onToggleSave,
}: JobBoardProps) {
  const [query, setQuery] = useState('')
  const [workFilter, setWorkFilter] = useState<'all' | RemoteFilter>('all')
  const [sortNewest, setSortNewest] = useState(true)
  const [selectedId, setSelectedId] = useState('')

  const visibleJobs = useMemo(
    () => filterAndSortJobs(jobs, { query, workFilter, sortNewest }),
    [jobs, query, sortNewest, workFilter],
  )

  const selectedJob = useMemo(
    () => visibleJobs.find((job) => job.id === selectedId) ?? visibleJobs[0] ?? null,
    [selectedId, visibleJobs],
  )

  const { resolvedJob, loading: detailLoading, error: detailError, clearDetailError } = useJobDetail(selectedJob)

  function handleSelectJob(jobId: string) {
    setSelectedId(jobId)
    clearDetailError()
    if (window.matchMedia('(max-width: 720px)').matches) {
      window.setTimeout(() => {
        document.querySelector('.detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }

  const hasJobs = jobs.length > 0

  return (
    <>
      <ResultsToolbar
        visibleCount={visibleJobs.length}
        hasJobs={hasJobs}
        query={query}
        workFilter={workFilter}
        sortNewest={sortNewest}
        onQueryChange={setQuery}
        onWorkFilterChange={setWorkFilter}
        onToggleSort={() => setSortNewest((value) => !value)}
      />

      {loading ? (
        <ResultsSkeleton />
      ) : visibleJobs.length === 0 ? (
        hasJobs ? (
          <EmptyStateCard
            title="No jobs matched your filters."
            description="Clear the filter or pick another work mode."
            action={(
              <Button type="button" variant="link" onClick={() => { setQuery(''); setWorkFilter('all') }}>
                Clear filters
              </Button>
            )}
          />
        ) : (
          <EmptyStateCard
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        )
      ) : (
        <div className="results-layout">
          <section className="job-list" aria-label="Job results" aria-live="polite">
            {visibleJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                selected={selectedJob?.id === job.id}
                saved={savedIds.includes(job.id)}
                onSelect={() => handleSelectJob(job.id)}
                onToggleSave={() => onToggleSave(job)}
              />
            ))}
          </section>

          {selectedJob && resolvedJob && (
            <JobDetailPanel
              job={resolvedJob}
              saved={savedIds.includes(resolvedJob.id)}
              loading={detailLoading}
              error={detailError}
              onToggleSave={() => onToggleSave(resolvedJob)}
            />
          )}
        </div>
      )}
    </>
  )
}
