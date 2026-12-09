'use client'

import type { ReactNode } from 'react'
import type { PageRoute } from '@/lib/routes'
import { Header } from './Header'
import { SideMenu } from './SideMenu'

type AppLayoutProps = {
  route: PageRoute
  savedCount: number
  onBeforeNavigate: (next: PageRoute) => void
  children: ReactNode
}

export function AppLayout({ route, savedCount, onBeforeNavigate, children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Header onBeforeNavigate={onBeforeNavigate} />
      <SideMenu route={route} savedCount={savedCount} onBeforeNavigate={onBeforeNavigate} />
      <main className="page-content">{children}</main>
    </div>
  )
}
