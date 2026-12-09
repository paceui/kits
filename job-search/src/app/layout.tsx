import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import { JobWorkspaceProvider } from '@/components/JobWorkspaceProvider'
import { Providers } from '@/components/Providers'
import '../index.css'

export const metadata: Metadata = {
  title: 'Job Finder - Local Job Search',
  description: 'A calm, local-first job search. Parse your resume locally and find real roles via Monid.',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  themeColor: '#f7f7f5',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <JobWorkspaceProvider>{children}</JobWorkspaceProvider>
        </Providers>
      </body>
    </html>
  )
}
