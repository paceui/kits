import {
  Bookmark,
  Reddit,
  Search,
  Settings,
  Tag,
} from '@/components/icons'

export type View = 'find' | 'saved' | 'topics' | 'settings'

type SidebarProps = {
  view: View
  onNavigate: (view: View) => void
  savedCount: number
  topicCount: number
  connected: boolean
  demoMode: boolean
  onToggleDemo: (value: boolean) => void
}

const navItems: Array<{ id: View; label: string; icon: typeof Search }> = [
  { id: 'find', label: 'Find posts', icon: Search },
  { id: 'saved', label: 'Saved threads', icon: Bookmark },
  { id: 'topics', label: 'Topics', icon: Tag },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({
  view,
  onNavigate,
  savedCount,
  topicCount,
  connected,
  demoMode,
  onToggleDemo,
}: SidebarProps) {
  const counts: Partial<Record<View, number>> = { saved: savedCount, topics: topicCount }

  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => onNavigate('find')} aria-label="Threadline home">
        <span className="brand-mark"><Reddit size={20} strokeWidth={2} /></span>
        <span className="brand-word">threadline<span className="brand-period">.</span></span>
      </button>

      <div className="sidebar-label">Workspace</div>
      <nav className="primary-nav" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon
          const count = counts[item.id]
          return (
            <button
              key={item.id}
              className={`nav-item ${view === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
              {count !== undefined && <span className="nav-count">{count}</span>}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-mode">
        <span className={`connection-dot ${demoMode ? 'demo' : connected ? 'live' : ''}`} />
        <strong>{demoMode ? 'Preview' : 'Live'}</strong>
        {connected && (
          <button
            className={`toggle ${demoMode ? 'on' : ''}`}
            onClick={() => onToggleDemo(!demoMode)}
            aria-pressed={demoMode}
            aria-label="Toggle preview mode"
          >
            <span />
          </button>
        )}
      </div>
    </aside>
  )
}
