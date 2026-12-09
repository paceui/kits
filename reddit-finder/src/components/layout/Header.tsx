'use client'

import Link from 'next/link'
import { ArrowUpRight, Layers } from '@/components/icons'
import { Button } from '@/components/ui/button'

export function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <Link href="/" className="brand-button" aria-label="Reddit Finder home">
          <span className="brand-mark"><Layers size={16} /></span>
          <span>Reddit Finder</span>
        </Link>

        <div className="header-right">
          <span className="header-cta-note">Get free signup credit</span>
          <Button asChild size="sm">
            <a href="https://kits.paceui.com/l/monid" target="_blank" rel="noreferrer">
              Monid.ai <ArrowUpRight size={15} />
            </a>
          </Button>
        </div>
      </div>
    </header>
  )
}
