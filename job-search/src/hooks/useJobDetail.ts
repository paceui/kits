'use client'

import { useEffect, useState } from 'react'
import { jobGateway, type JobGateway } from '@/services/jobApi'
import type { Job } from '@/types/job'

export function useJobDetail(selectedJob: Job | null, gateway: JobGateway = jobGateway) {
  const [details, setDetails] = useState<Record<string, Job>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!selectedJob) return
    if (selectedJob.description && selectedJob.description.length > 240) return
    if (details[selectedJob.id]) return

    let cancelled = false
    setLoading(true)
    setError('')
    gateway.loadJobDetail(selectedJob.id)
      .then((result) => {
        if (cancelled || !result.job) return
        setDetails((current) => ({ ...current, [selectedJob.id]: result.job }))
      })
      .catch((caught) => {
        if (cancelled) return
        setError(caught instanceof Error ? caught.message : 'Could not load job details.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [details, gateway, selectedJob])

  const resolvedJob = selectedJob ? (details[selectedJob.id] ?? selectedJob) : null

  return { resolvedJob, loading, error, clearDetailError: () => setError('') }
}
