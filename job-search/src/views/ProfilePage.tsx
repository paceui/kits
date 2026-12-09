'use client'

import { useState } from 'react'
import { ArrowRight } from '@/components/icons'
import { useJobWorkspace } from '@/components/JobWorkspaceProvider'
import { BackgroundLinksSection } from '@/components/profile/BackgroundLinksSection'
import { BasicInfoSection } from '@/components/profile/BasicInfoSection'
import { ResumeDropzone } from '@/components/profile/ResumeDropzone'
import { SearchPreferencesSection } from '@/components/profile/SearchPreferencesSection'
import { SkillsSection } from '@/components/profile/SkillsSection'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/elements/PageHeader'
import { StatusBanner } from '@/elements/StatusBanner'

export function ProfilePage() {
  const {
    profile,
    profileSaved,
    uploading,
    uploadError,
    parseWarning,
    patchProfile,
    setSkills,
    handleResumeUpload,
    handleStartSearch,
  } = useJobWorkspace()

  const [validationError, setValidationError] = useState('')
  const canSearch = Boolean(profile.desiredRole.trim() || profile.headline.trim())
  const shownError = validationError || uploadError

  return (
    <div className="page-container">
      <PageHeader
        title="Profile"
        subtitle="Upload a resume PDF to pre-fill your details, or fill in the form below. Saved automatically in this browser."
        actions={(
          <>
            {profileSaved && <Badge className="bg-tertiary text-tertiary-foreground">Saved</Badge>}
            <Button type="button" onClick={handleStartSearch} disabled={!canSearch}>
              {canSearch ? <>Find jobs <ArrowRight size={15} /></> : 'Add a target role'}
            </Button>
          </>
        )}
      />

      <StatusBanner variant="warn" message={parseWarning} />
      <StatusBanner
        variant="error"
        message={shownError}
        onDismiss={() => setValidationError('')}
      />

      <div className="form-stack">
        <ResumeDropzone
          uploading={uploading}
          onFile={handleResumeUpload}
          onValidationError={setValidationError}
        />

        <BasicInfoSection
          values={{
            fullName: profile.fullName,
            email: profile.email,
            phone: profile.phone,
            location: profile.location,
            headline: profile.headline,
          }}
          onChange={patchProfile}
        />

        <SearchPreferencesSection
          values={{
            desiredRole: profile.desiredRole,
            desiredLocation: profile.desiredLocation,
            yearsExperience: profile.yearsExperience,
            workMode: profile.workMode,
          }}
          onChange={patchProfile}
        />

        <SkillsSection skills={profile.skills} onChange={setSkills} />

        <BackgroundLinksSection
          values={{
            summary: profile.summary,
            experience: profile.experience,
            education: profile.education,
            links: profile.links,
          }}
          onChange={patchProfile}
        />

        <div className="form-footer-actions">
          <Button type="button" onClick={handleStartSearch} disabled={!canSearch}>
            {canSearch ? <>Search jobs <ArrowRight size={15} /></> : 'Add a target role first'}
          </Button>
        </div>
      </div>
    </div>
  )
}
