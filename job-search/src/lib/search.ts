import type { Job, Profile, RemoteFilter } from '@/types/job'
import { workModeKey } from './format'

export type SearchDraft = {
  query: string
  location: string
  remote: RemoteFilter
  pages: number
}

export type JobFilterState = {
  query: string
  workFilter: 'all' | RemoteFilter
  sortNewest: boolean
}

export function draftFromProfile(profile: Profile): SearchDraft {
  const query = cleanQuery(profile.desiredRole || profile.headline || '')
  const location = profile.desiredLocation || profile.location || ''
  const remote = profile.workMode
  return {
    query,
    location: location.toLowerCase().includes('remote') && remote === 'all' ? '' : location,
    remote,
    pages: 1,
  }
}

function cleanQuery(value: string): string {
  const head = value.split(/[|•·]/)[0] ?? ''
  return head
    .replace(/\s+at\s+[^,\u2013\u2014-]+$/i, '')
    .replace(/\s*[\u2013\u2014-]\s*(seeking|open to|available).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

export function filterAndSortJobs(jobs: readonly Job[], state: JobFilterState): Job[] {
  const normalized = state.query.trim().toLowerCase()
  return jobs
    .filter((job) => state.workFilter === 'all' || workModeKey(job.workMode) === state.workFilter)
    .filter((job) => {
      if (!normalized) return true
      return [job.title, job.company, job.location, job.jobFunction, job.industries]
        .filter((field): field is string => Boolean(field))
        .some((value) => value.toLowerCase().includes(normalized))
    })
    .sort((left, right) => {
      const leftDate = left.postedAt ? Date.parse(left.postedAt) : 0
      const rightDate = right.postedAt ? Date.parse(right.postedAt) : 0
      return state.sortNewest ? rightDate - leftDate : leftDate - rightDate
    })
}
