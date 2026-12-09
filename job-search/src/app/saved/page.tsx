import type { Metadata } from 'next'
import { SavedPage } from '@/views/SavedPage'

export const metadata: Metadata = {
  title: 'Job Finder - Saved',
}

export default function SavedRoute() {
  return <SavedPage />
}
