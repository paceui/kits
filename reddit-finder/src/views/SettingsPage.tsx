'use client'

import { Lock, Search } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRedditWorkspace } from '@/components/RedditWorkspaceProvider'
import { PageHeader } from '@/elements/PageHeader'

export function SettingsPage() {
  const { connected, savedPosts, savedTopics } = useRedditWorkspace()

  return (
    <div className="page-container">
      <PageHeader
        title="Settings"
        subtitle="Search mode and local data."
        actions={(
          <Badge variant="secondary">{connected ? 'Live search' : 'Not connected'}</Badge>
        )}
      />

      <div className="settings-grid">
        <Card className="settings-card py-4 gap-0">
          <CardHeader className="settings-head px-4">
            <span className="settings-icon"><Search size={17} /></span>
            <CardTitle>Search mode</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="settings-row">
              <div>
                <strong>{connected ? 'Live search' : 'Offline'}</strong>
                <p>Public posts from Reddit via the Monid API.</p>
              </div>
            </div>
            {!connected && (
              <p className="settings-note">
                Live search needs a Monid API key in your local environment file.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="settings-card py-4 gap-0">
          <CardHeader className="settings-head px-4">
            <span className="settings-icon"><Lock size={17} /></span>
            <CardTitle>Local data</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="settings-row">
              <div>
                <strong>{savedPosts.length} saved threads</strong>
                <p>Stored in this browser.</p>
              </div>
            </div>
            <div className="settings-row">
              <div>
                <strong>{savedTopics.length} saved topics</strong>
                <p>Stored in this browser.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
