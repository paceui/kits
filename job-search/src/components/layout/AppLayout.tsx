import type { ReactNode } from 'react'
import type { PageRoute } from '@/lib/router'
import { Header } from './Header'
import { SideMenu } from './SideMenu'

type AppLayoutProps = {
  route: PageRoute
  savedCount: number
  onNavigate: (next: PageRoute) => void
  children: ReactNode
}

export function AppLayout({ route, savedCount, onNavigate, children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Header onNavigate={onNavigate} />
      <SideMenu route={route} savedCount={savedCount} onNavigate={onNavigate} />
      <main className="page-content">{children}</main>
    </div>
  )
}
