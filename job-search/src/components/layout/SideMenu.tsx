import { useState, type MouseEvent } from 'react'
import { Bookmark, Menu, Search, UserRound } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { isPlainLeftClick, type PageRoute } from '@/lib/router'

type SideMenuProps = {
  route: PageRoute
  savedCount: number
  onNavigate: (next: PageRoute) => void
}

const NAV_ITEMS: ReadonlyArray<{ href: PageRoute; label: string; icon: typeof UserRound }> = [
  { href: '/profile', label: 'Profile', icon: UserRound },
  { href: '/jobs', label: 'Jobs', icon: Search },
  { href: '/saved', label: 'Saved', icon: Bookmark },
]

export function SideMenu({ route, savedCount, onNavigate }: SideMenuProps) {
  const [menuOpen, setMenuOpen] = useState(true)

  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, href: PageRoute) {
    if (!isPlainLeftClick(event)) return
    event.preventDefault()
    onNavigate(href)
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
              return (
                <Button
                  key={item.href}
                  asChild
                  variant="ghost"
                  className={`side-menu-item justify-start h-9 px-2.5 ${active ? 'active' : ''}`}
                >
                  <a
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={(event) => handleLinkClick(event, item.href)}
                  >
                    <Icon size={15} />
                    <span>{item.label}</span>
                    {item.href === '/saved' && (
                      <Badge className="ml-auto bg-tertiary text-tertiary-foreground tabular-nums">
                        {savedCount}
                      </Badge>
                    )}
                  </a>
                </Button>
              )
            })}
          </nav>
        </Card>
      )}
    </aside>
  )
}
