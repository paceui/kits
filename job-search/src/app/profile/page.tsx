import type { Metadata } from 'next'
import { ProfilePage } from '@/views/ProfilePage'

export const metadata: Metadata = {
  title: 'Job Finder - Profile',
}

export default function ProfileRoute() {
  return <ProfilePage />
}
