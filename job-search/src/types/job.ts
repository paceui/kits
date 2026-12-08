export type WorkMode = 'Remote' | 'Hybrid' | 'On-site' | 'Not specified'

export type RemoteFilter = 'all' | 'remote' | 'hybrid' | 'onsite'

export type Job = {
  id: string
  title: string
  company: string
  location: string
  url: string
  postedAt: string | null
  description: string | null
  seniority: string | null
  employmentType: string | null
  jobFunction: string | null
  industries: string | null
  workMode: WorkMode
  source: string
  fetchedAt: string
}

export type ProfileLinks = {
  linkedin: string
  github: string
  portfolio: string
}

export type Profile = {
  fullName: string
  email: string
  phone: string
  location: string
  headline: string
  summary: string
  skills: string[]
  links: ProfileLinks
  yearsExperience: string
  education: string
  experience: string
  desiredRole: string
  desiredLocation: string
  workMode: RemoteFilter
}

export type ParsedProfile = Profile & {
  parsed: {
    pages: number
    characters: number
    fields: Record<string, boolean>
  }
}

export type ApiStatus = {
  configured: boolean
  mock: boolean
  node: string
  local: boolean
}

export type RunSummary = {
  runId: string
  cost: { value: number; unit: string; currency: string } | null
  resultCount: number
  page: number
}

export type SearchResponse = {
  jobs: Job[]
  runs: RunSummary[]
  totalCost: number
  warnings: string[]
  search: { query: string; location: string; remote: RemoteFilter; pages: number }
}

export type SearchRequest = {
  query: string
  location: string
  remote: RemoteFilter
  pages: number
}
