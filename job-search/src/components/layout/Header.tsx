import type { MouseEvent } from 'react'
import { ArrowUpRight, Compass } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { isPlainLeftClick, type PageRoute } from '@/lib/router'

type HeaderProps = {
  onNavigate: (next: PageRoute) => void
}

export function Header({ onNavigate }: HeaderProps) {
  function handleBrandClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!isPlainLeftClick(event)) return
    event.preventDefault()
    onNavigate('/profile')
  }

  return (
    <header className="app-header">
      <div className="header-inner">
        <a
          href="/profile"
          className="brand-button"
          onClick={handleBrandClick}
          aria-label="Kit home"
        >
          <span className="brand-mark"><Compass size={17} strokeWidth={2} /></span>
          <span>Kit</span>
        </a>

        <div className="header-right">
          <span className="header-cta-note">Get free signup credit</span>
          <Button asChild size="sm">
            <a href="https://monid.ai?fpr=paceui" target="_blank" rel="noreferrer">
              Monid.ai <ArrowUpRight size={15} />
            </a>
          </Button>
        </div>
      </div>
    </header>
  )
}
