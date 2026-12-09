import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import { Providers } from '@/components/Providers'
import { RedditWorkspaceProvider } from '@/components/RedditWorkspaceProvider'
import '../index.css'

export const metadata: Metadata = {
  title: 'Reddit Finder - Local Reddit Search',
  description:
    "A calm, local-first Reddit post finder. Search any topic through Monid's free social API, read the discussion, and save the threads worth keeping.",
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
          <RedditWorkspaceProvider>{children}</RedditWorkspaceProvider>
        </Providers>
      </body>
    </html>
  )
}
