'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import type { SearchFilters, SortOption, TimeOption } from '@/types/reddit'
import { Delete, PlusSign, Search, Tag, Time } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useRedditWorkspace } from '@/components/RedditWorkspaceProvider'
import { EmptyState } from '@/components/EmptyState'
import { sortLabel, timeLabel } from '@/lib/format'
import { PageHeader } from '@/elements/PageHeader'

const sorts: Array<{ value: SortOption; label: string }> = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'hot', label: 'Hot' },
  { value: 'top', label: 'Top' },
  { value: 'new', label: 'New' },
  { value: 'comments', label: 'Most comments' },
]

const times: Array<{ value: TimeOption; label: string }> = [
  { value: 'hour', label: 'Past hour' },
  { value: 'day', label: 'Past 24 hours' },
  { value: 'week', label: 'Past week' },
  { value: 'month', label: 'Past month' },
  { value: 'year', label: 'Past year' },
  { value: 'all', label: 'All time' },
]

export function TopicsPage() {
  const { filters, savedTopics, addTopic, runTopic, deleteTopic } = useRedditWorkspace()

  const [draft, setDraft] = useState<SearchFilters>({
    topic: '',
    subreddit: '',
    sort: filters.sort,
    time: filters.time,
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!draft.topic.trim()) return
    addTopic({ ...draft, topic: draft.topic.trim(), subreddit: draft.subreddit.trim() })
    setDraft({ topic: '', subreddit: '', sort: draft.sort, time: draft.time })
  }

  return (
    <div className="page-container">
      <PageHeader
        title="Topics"
        subtitle="Save a search with its filters and run it again in one click."
        actions={(
          <Badge variant="secondary" className="gap-1.5">
            <Tag size={11} /> {savedTopics.length === 1 ? '1 topic' : `${savedTopics.length} topics`}
          </Badge>
        )}
      />

      <Card className="mb-3.5 py-2.5">
        <CardContent className="search-panel-grid px-3">
          <Input
            value={draft.topic}
            onChange={(event) => setDraft((current) => ({ ...current, topic: event.target.value }))}
            placeholder="Topic to save"
            autoComplete="off"
            aria-label="Topic to save"
          />

          <Input
            value={draft.subreddit}
            onChange={(event) => setDraft((current) => ({ ...current, subreddit: event.target.value }))}
            placeholder="Subreddit (optional)"
            autoComplete="off"
            aria-label="Subreddit for saved topic"
          />

          <Select
            value={draft.sort}
            onValueChange={(value) => setDraft((current) => ({ ...current, sort: value as SortOption }))}
          >
            <SelectTrigger className="w-full" aria-label="Default sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sorts.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={draft.time}
            onValueChange={(value) => setDraft((current) => ({ ...current, time: value as TimeOption }))}
          >
            <SelectTrigger className="w-full" aria-label="Default time window">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {times.map((option) => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button type="button" className="search-submit-btn" disabled={!draft.topic.trim()} onClick={handleSubmit}>
            <PlusSign size={15} /> Save topic
          </Button>
        </CardContent>
      </Card>

      {savedTopics.length === 0 ? (
        <EmptyState
          icon={<Tag size={19} />}
          title="No topics saved."
          description="Add a topic above and it will be ready to run later."
          actions={(
            <Button asChild variant="link">
              <Link href="/">
                <Search size={15} /> Find posts instead
              </Link>
            </Button>
          )}
        />
      ) : (
        <div className="topic-grid">
          {savedTopics.map((topic) => (
            <Card key={topic.id} className="py-4 gap-0">
              <CardContent className="px-4">
                <div className="topic-card-top">
                  <h3>{topic.topic}</h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="topic-delete"
                    onClick={() => deleteTopic(topic.id)}
                    aria-label={`Delete topic ${topic.topic}`}
                  >
                    <Delete size={14} />
                  </Button>
                </div>
                <p>
                  {topic.subreddit ? `r/${topic.subreddit}` : 'All of Reddit'} · {sortLabel(topic.sort)} · {timeLabel(topic.time)}
                </p>
                <div className="topic-meta">
                  <span className="topic-pill">
                    <Time size={10} /> {topic.lastRunAt ? `last run ${new Date(topic.lastRunAt).toLocaleDateString()}` : 'not run yet'}
                  </span>
                  <span className="topic-pill">saved {new Date(topic.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="topic-actions">
                  <Button type="button" size="sm" onClick={() => runTopic(topic)}>
                    <Search size={14} /> Run search
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
