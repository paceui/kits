import { useEffect, useState } from 'react'
import { Loader2 } from '@/components/icons'
import { AppLayout } from '@/components/layout/AppLayout'
import { StatusBanner } from '@/elements/StatusBanner'
import { useJobSearch } from '@/hooks/useJobSearch'
import { useProfileState } from '@/hooks/useProfileState'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import { useRoute, type PageRoute } from '@/lib/router'
import { JobsPage } from '@/pages/JobsPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { SavedPage } from '@/pages/SavedPage'
import { jobGateway } from '@/services/jobApi'

function App() {
  const { route, navigate } = useRoute()
  const [booting, setBooting] = useState(true)
  const [serverError, setServerError] = useState('')

  const {
    profile,
    saved: profileSaved,
    uploading,
    uploadError,
    parseWarning,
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
    patchDraft,
    syncDraft,
    clearError,
    runSearch,
  } = useJobSearch(profile)

  const { savedJobs, savedIds, toggleSave } = useSavedJobs()

  useEffect(() => {
    let cancelled = false
    jobGateway.getStatus()
      .catch((error: unknown) => {
        if (!cancelled) {
          setServerError(error instanceof Error ? error.message : 'The local server is not reachable.')
        }
      })
      .finally(() => {
        if (!cancelled) setBooting(false)
      })
    return () => { cancelled = true }
  }, [])

  function goTo(next: PageRoute) {
    clearError()
    if (next === '/jobs' || next === '/saved') {
      syncDraft(profile)
    }
    navigate(next)
  }

  async function handleResumeUpload(file: File) {
    const next = await uploadResume(file)
    if (next) syncDraft(next)
  }

  function handleStartSearch() {
    syncDraft(profile)
    navigate('/jobs')
  }

  function handleRunSearch() {
    navigate('/jobs')
    void runSearch()
  }

  if (booting) {
    return (
      <div className="boot-screen">
        <Loader2 size={18} className="spin" />
        <span>Loading workspace…</span>
      </div>
    )
  }

  return (
    <AppLayout route={route} savedCount={savedJobs.length} onNavigate={goTo}>
      <StatusBanner
        variant="error"
        message={serverError ? `Local server offline: ${serverError}` : ''}
      />

      {route === '/profile' && (
        <ProfilePage
          profile={profile}
          saved={profileSaved}
          uploading={uploading}
          uploadError={uploadError}
          warning={parseWarning}
          onFile={handleResumeUpload}
          onPatch={patchProfile}
          onSkillsChange={setSkills}
          onSearch={handleStartSearch}
        />
      )}

      {route === '/jobs' && (
        <JobsPage
          jobs={jobs}
          savedIds={savedIds}
          draft={draft}
          searching={searching}
          searchError={searchError}
          warnings={warnings}
          onDraftChange={patchDraft}
          onSearch={handleRunSearch}
          onToggleSave={toggleSave}
          onNavigate={goTo}
        />
      )}

      {route === '/saved' && (
        <SavedPage
          jobs={savedJobs}
          savedIds={savedIds}
          onToggleSave={toggleSave}
          onNavigate={goTo}
        />
      )}
    </AppLayout>
  )
}

export default App
