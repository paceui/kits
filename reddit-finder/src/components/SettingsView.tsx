import { Lock, Search, Sparkles } from '@/components/icons'

type SettingsViewProps = {
  connected: boolean
  demoMode: boolean
  savedCount: number
  topicCount: number
  onToggleDemo: (value: boolean) => void
}

export function SettingsView({
  connected,
  demoMode,
  savedCount,
  topicCount,
  onToggleDemo,
}: SettingsViewProps) {
  return (
    <div className="animate-in">
      <div className="hero">
        <div>
          <div className="eyebrow"><Sparkles size={12} /> Settings</div>
          <h1>Settings</h1>
          <p>Search mode and local data.</p>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-card">
          <div className="settings-head">
            <span className="settings-icon"><Search size={17} /></span>
            <div>
              <h2>Search mode</h2>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <strong>{demoMode ? 'Preview mode' : 'Live search'}</strong>
              <p>{demoMode ? 'Sample threads, no network calls.' : 'Public posts from Reddit.'}</p>
            </div>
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
        </div>

        <div className="settings-card">
          <div className="settings-head">
            <span className="settings-icon"><Lock size={17} /></span>
            <div>
              <h2>Local data</h2>
            </div>
          </div>
          <div className="settings-row">
            <div><strong>{savedCount} saved threads</strong><p>Stored in this browser.</p></div>
          </div>
          <div className="settings-row">
            <div><strong>{topicCount} saved topics</strong><p>Stored in this browser.</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}
