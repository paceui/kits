import { Activity, Loader2Icon } from '@/components/icons'
import type { View } from './Sidebar'

type TopbarProps = {
  view: View
  demoMode: boolean
  searching: boolean
}

const labels: Record<View, string> = {
  find: 'Find posts',
  saved: 'Saved threads',
  topics: 'Topics',
  settings: 'Settings',
}

export function Topbar({ view, demoMode, searching }: TopbarProps) {
  const mode = demoMode ? 'demo' : 'live'
  const modeLabel = demoMode ? 'SAMPLE' : searching ? 'SEARCHING' : 'LIVE'

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span>
        <span className="crumb-sep">/</span>
        <strong>{labels[view]}</strong>
      </div>
      <div className="topbar-actions">
        <span className={`status-pill ${mode}`} aria-live="polite">
          {searching && !demoMode ? <Loader2Icon size={11} className="spin" /> : <Activity size={11} />}
          <span className="status-dot" />
          <span>{modeLabel}</span>
        </span>
      </div>
    </header>
  )
}
