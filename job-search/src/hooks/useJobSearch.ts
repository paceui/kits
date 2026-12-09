'use client'

import { useCallback, useState } from 'react'
import { draftFromProfile, type SearchDraft } from '@/lib/search'
import { jobGateway, type JobGateway } from '@/services/jobApi'
import { jobsStorage, type StorageRepository } from '@/services/storage'
import type { Job, Profile } from '@/types/job'

export function useJobSearch(
  initialProfile: Profile,
  gateway: JobGateway = jobGateway,
  storage: StorageRepository<Job[]> = jobsStorage,
) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [draft, setDraft] = useState<SearchDraft>(() => draftFromProfile(initialProfile))
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [warnings, setWarnings] = useState<string[]>([])

  const hydrateJobs = useCallback((profile: Profile) => {
    setJobs(storage.read())
    setDraft(draftFromProfile(profile))
  }, [storage])

  const patchDraft = useCallback((patch: Partial<SearchDraft>) => {
    setDraft((current) => ({ ...current, ...patch }))
  }, [])

  const syncDraft = useCallback((profile: Profile) => {
    setDraft(draftFromProfile(profile))
  }, [])

  const clearError = useCallback(() => {
    setSearchError('')
  }, [])

  const runSearch = useCallback(async () => {
    const query = draft.query.trim()
    if (!query) {
      setSearchError('Enter a role or keyword to search.')
      return
    }

    setSearching(true)
    setSearchError('')
    setWarnings([])

    try {
      const result = await gateway.searchJobs({
        query,
        location: draft.location.trim(),
        remote: draft.remote,
        pages: draft.pages,
      })
      setJobs(result.jobs)
      storage.write(result.jobs)
      setWarnings(result.warnings)
      if (result.jobs.length === 0) {
        setSearchError('No listings matched that query. Try a broader role or location.')
      }
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'The search failed.')
    } finally {
      setSearching(false)
    }
  }, [draft, gateway, storage])

  return {
    jobs,
    draft,
    searching,
    searchError,
    warnings,
    hydrateJobs,
    patchDraft,
    syncDraft,
    clearError,
    runSearch,
  }
}
