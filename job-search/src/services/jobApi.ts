import type {
  ApiStatus,
  Job,
  ParsedProfile,
  SearchRequest,
  SearchResponse,
} from '@/types/job'
import { requestJson } from './http'

export interface ResumeParseResult {
  profile: ParsedProfile
  text: string
  warning: string
}

export interface JobGateway {
  getStatus(): Promise<ApiStatus>
  parseResume(file: File): Promise<ResumeParseResult>
  searchJobs(input: SearchRequest): Promise<SearchResponse>
  loadJobDetail(jobId: string): Promise<{ job: Job }>
}

export const jobGateway: JobGateway = {
  getStatus() {
    return requestJson<ApiStatus>('/api/status')
  },

  parseResume(file: File) {
    return requestJson<ResumeParseResult>('/api/resume/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/pdf' },
      body: file,
    })
  },

  searchJobs(input: SearchRequest) {
    return requestJson<SearchResponse>('/api/jobs/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  },

  loadJobDetail(jobId: string) {
    return requestJson<{ job: Job }>('/api/jobs/detail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId }),
    })
  },
}
