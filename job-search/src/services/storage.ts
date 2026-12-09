import type { Job, Profile } from '@/types/job'
import { normalizeProfile } from '@/lib/profile'

export interface StorageRepository<T> {
  read(): T
  write(value: T): boolean
}

export function createLocalStorageRepository<T>(
  key: string,
  sanitize: (raw: unknown) => T,
): StorageRepository<T> {
  return {
    read(): T {
      if (typeof window === 'undefined') return sanitize(null)
      try {
        const raw = window.localStorage.getItem(key)
        if (!raw) return sanitize(null)
        return sanitize(JSON.parse(raw) as unknown)
      } catch {
        return sanitize(null)
      }
    },
    write(value: T): boolean {
      if (typeof window === 'undefined') return false
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
        return true
      } catch {
        return false
      }
    },
  }
}

function sanitizeJobList(raw: unknown, maxItems?: number): Job[] {
  if (!Array.isArray(raw)) return []
  const valid = raw.filter(
    (item): item is Job => Boolean(item && typeof item === 'object' && typeof (item as Job).id === 'string'),
  )
  return typeof maxItems === 'number' ? valid.slice(0, maxItems) : valid
}

export const profileStorage: StorageRepository<Profile> = createLocalStorageRepository<Profile>(
  'job-finder.profile.v3',
  (raw) => normalizeProfile(raw as Partial<Profile> | null | undefined),
)

export const savedJobsStorage: StorageRepository<Job[]> = createLocalStorageRepository<Job[]>(
  'job-finder.saved.v3',
  (raw) => sanitizeJobList(raw),
)

export const jobsStorage: StorageRepository<Job[]> = {
  read: () => createLocalStorageRepository<Job[]>('job-finder.jobs.v3', (raw) => sanitizeJobList(raw, 200)).read(),
  write: (jobs: Job[]) => createLocalStorageRepository<Job[]>('job-finder.jobs.v3', (raw) => sanitizeJobList(raw, 200)).write(jobs.slice(0, 200)),
}
