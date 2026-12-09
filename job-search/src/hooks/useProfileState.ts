'use client'

import { useCallback, useEffect, useState } from 'react'
import { emptyProfile, normalizeProfile } from '@/lib/profile'
import { jobGateway, type JobGateway } from '@/services/jobApi'
import { profileStorage, type StorageRepository } from '@/services/storage'
import type { Profile } from '@/types/job'

export function useProfileState(
  gateway: JobGateway = jobGateway,
  storage: StorageRepository<Profile> = profileStorage,
) {
  const [profile, setProfile] = useState<Profile>(() => emptyProfile())
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [parseWarning, setParseWarning] = useState('')

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => setSaved(false), 1600)
    return () => window.clearTimeout(timer)
  }, [saved])

  const hydrateProfile = useCallback((): Profile => {
    const stored = storage.read()
    setProfile(stored)
    return stored
  }, [storage])

  const applyProfile = useCallback((next: Profile) => {
    setProfile(next)
    storage.write(next)
    setSaved(true)
  }, [storage])

  const patchProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((current) => {
      const next = { ...current, ...patch }
      storage.write(next)
      return next
    })
    setSaved(true)
  }, [storage])

  const setSkills = useCallback((skills: string[]) => {
    patchProfile({ skills })
  }, [patchProfile])

  const uploadResume = useCallback(async (file: File): Promise<Profile | null> => {
    setUploading(true)
    setUploadError('')
    setParseWarning('')
    try {
      const result = await gateway.parseResume(file)
      const next = normalizeProfile(result.profile)
      applyProfile(next)
      setParseWarning(result.warning)
      return next
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not read that PDF.')
      return null
    } finally {
      setUploading(false)
    }
  }, [applyProfile, gateway])

  return {
    profile,
    saved,
    uploading,
    uploadError,
    parseWarning,
    hydrateProfile,
    patchProfile,
    setSkills,
    uploadResume,
  }
}
