'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Bookmark, Menu, Search, Settings, Tag } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { routeFromPath, type PageRoute } from '@/lib/routes'

type SideMenuProps = {
  savedCount: number
  topicCount: number
}

const NAV_ITEMS: ReadonlyArray<{ href: PageRoute; label: string; icon: typeof Search }> = [
  { href: '/', label: 'Find posts', icon: Search },
  { href: '/saved', label: 'Saved threads', icon: Bookmark },
  { href: '/topics', label: 'Topics', icon: Tag },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function SideMenu({ savedCount, topicCount }: SideMenuProps) {
  const [menuOpen, setMenuOpen] = useState(true)
  const route = routeFromPath(usePathname())
  const counts: Partial<Record<PageRoute, number>> = {
    '/saved': savedCount,
    '/topics': topicCount,
  }

  return (
    <aside className="side-menu-anchor" aria-label="Workspace navigation">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="side-menu-button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-expanded={menuOpen}
        aria-controls="workspace-collapsible-menu"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        <Menu size={16} />
      </Button>

      {menuOpen && (
        <Card className="side-menu-panel py-1.5 gap-0">
          <nav id="workspace-collapsible-menu" className="grid gap-1 px-1.5" aria-label="Pages">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = route === item.href
              const count = counts[item.href]
              return (
                <Button
                  key={item.href}
                  asChild
                  variant="ghost"
                  className={`side-menu-item justify-start h-9 px-2.5 ${active ? 'active' : ''}`}
                >
                  <Link href={item.href} aria-current={active ? 'page' : undefined}>
                    <Icon size={15} />
                    <span>{item.label}</span>
                    {count !== undefined && (
                      <Badge className="ml-auto bg-tertiary text-tertiary-foreground tabular-nums">
                        {count}
                      </Badge>
                    )}
                  </Link>
                </Button>
              )
            })}
          </nav>
        </Card>
      )}
    </aside>
  )
}
