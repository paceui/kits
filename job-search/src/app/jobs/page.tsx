import type { Metadata } from 'next'
import { JobsPage } from '@/views/JobsPage'

export const metadata: Metadata = {
  title: 'Job Finder - Jobs',
}

export default function JobsRoute() {
  return <JobsPage />
}
