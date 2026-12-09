'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2 } from '@/components/icons'
import { AppLayout } from '@/components/layout/AppLayout'
import { StatusBanner } from '@/elements/StatusBanner'
import { useJobSearch } from '@/hooks/useJobSearch'
import { useProfileState } from '@/hooks/useProfileState'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import { routeFromPath, type PageRoute } from '@/lib/routes'
import type { SearchDraft } from '@/lib/search'
import { jobGateway } from '@/services/jobApi'
import type { Job, Profile } from '@/types/job'

interface JobWorkspaceContextValue {
  profile: Profile
  profileSaved: boolean
  uploading: boolean
  uploadError: string
  parseWarning: string
  patchProfile: (patch: Partial<Profile>) => void
  setSkills: (skills: string[]) => void
  handleResumeUpload: (file: File) => Promise<void>
  jobs: readonly Job[]
  draft: SearchDraft
  searching: boolean
  searchError: string
  warnings: readonly string[]
  patchDraft: (patch: Partial<SearchDraft>) => void
  handleStartSearch: () => void
  handleRunSearch: () => void
  savedJobs: readonly Job[]
  savedIds: readonly string[]
  toggleSave: (job: Job) => void
  prepareNavigation: (next: PageRoute) => void
}

const JobWorkspaceContext = createContext<JobWorkspaceContextValue | null>(null)

export function useJobWorkspace(): JobWorkspaceContextValue {
  const ctx = useContext(JobWorkspaceContext)
  if (!ctx) {
    throw new Error('useJobWorkspace must be used inside JobWorkspaceProvider.')
  }
  return ctx
}

export function JobWorkspaceProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const route = routeFromPath(pathname)

  const [booting, setBooting] = useState(true)
  const [serverError, setServerError] = useState('')

  const {
    profile,
    saved: profileSaved,
    uploading,
    uploadError,
    parseWarning,
    hydrateProfile,
    patchProfile,
    setSkills,
    uploadResume,
  } = useProfileState()

  const {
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
  } = useJobSearch(profile)

  const { savedJobs, savedIds, hydrateSavedJobs, toggleSave } = useSavedJobs()

  useEffect(() => {
    let cancelled = false
    const storedProfile = hydrateProfile()
    hydrateJobs(storedProfile)
    hydrateSavedJobs()

    jobGateway
      .getStatus()
      .catch((error: unknown) => {
        if (!cancelled) {
          setServerError(error instanceof Error ? error.message : 'The local server is not reachable.')
        }
      })
      .finally(() => {
        if (!cancelled) setBooting(false)
      })

    return () => {
      cancelled = true
    }
  }, [hydrateJobs, hydrateProfile, hydrateSavedJobs])

  const prepareNavigation = useCallback(
    (next: PageRoute) => {
      clearError()
      if (next === '/jobs' || next === '/saved') {
        syncDraft(profile)
      }
    },
    [clearError, profile, syncDraft],
  )

  const handleResumeUpload = useCallback(
    async (file: File) => {
      const next = await uploadResume(file)
      if (next) syncDraft(next)
    },
    [syncDraft, uploadResume],
  )

  const handleStartSearch = useCallback(() => {
    syncDraft(profile)
    router.push('/jobs')
  }, [profile, router, syncDraft])

  const handleRunSearch = useCallback(() => {
    void runSearch()
  }, [runSearch])

  if (booting) {
    return (
      <div className="boot-screen">
        <Loader2 size={18} className="spin" />
        <span>Loading workspace…</span>
      </div>
    )
  }

  return (
    <JobWorkspaceContext.Provider
      value={{
        profile,
        profileSaved,
        uploading,
        uploadError,
        parseWarning,
        patchProfile,
        setSkills,
        handleResumeUpload,
        jobs,
        draft,
        searching,
        searchError,
        warnings,
        patchDraft,
        handleStartSearch,
        handleRunSearch,
        savedJobs,
        savedIds,
        toggleSave,
        prepareNavigation,
      }}
    >
      <AppLayout route={route} savedCount={savedJobs.length} onBeforeNavigate={prepareNavigation}>
        <StatusBanner
          variant="error"
          message={serverError ? `Local server offline: ${serverError}` : ''}
        />
        {children}
      </AppLayout>
    </JobWorkspaceContext.Provider>
  )
}
