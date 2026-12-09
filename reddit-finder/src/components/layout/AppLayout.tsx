'use client'

import type { ReactNode } from 'react'
import { Header } from './Header'
import { SideMenu } from './SideMenu'

type AppLayoutProps = {
  savedCount: number
  topicCount: number
  children: ReactNode
}

export function AppLayout({ savedCount, topicCount, children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Header />
      <SideMenu savedCount={savedCount} topicCount={topicCount} />
      <main className="page-content">{children}</main>
    </div>
  )
}
