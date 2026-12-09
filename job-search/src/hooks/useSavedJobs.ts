'use client'

import { useCallback, useMemo, useState } from 'react'
import { savedJobsStorage, type StorageRepository } from '@/services/storage'
import type { Job } from '@/types/job'

export function useSavedJobs(storage: StorageRepository<Job[]> = savedJobsStorage) {
  const [savedJobs, setSavedJobs] = useState<Job[]>([])

  const hydrateSavedJobs = useCallback(() => {
    setSavedJobs(storage.read())
  }, [storage])

  const savedIds = useMemo(() => savedJobs.map((job) => job.id), [savedJobs])

  const toggleSave = useCallback((job: Job) => {
    setSavedJobs((current) => {
      const exists = current.some((saved) => saved.id === job.id)
      const next = exists
        ? current.filter((saved) => saved.id !== job.id)
        : [job, ...current]
      storage.write(next)
      return next
    })
  }, [storage])

  return { savedJobs, savedIds, hydrateSavedJobs, toggleSave }
}
