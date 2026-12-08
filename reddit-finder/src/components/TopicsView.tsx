import { useState, type FormEvent } from 'react'
import type { SavedTopic, SearchFilters, SortOption, TimeOption } from '@/types/reddit'
import { Delete, PlusSign, Search, Tag, Time } from '@/components/icons'
import { sortLabel, timeLabel } from '@/lib/format'
import { EmptyState } from './EmptyState'

type TopicsViewProps = {
  topics: SavedTopic[]
  filters: SearchFilters
  onAdd: (filters: SearchFilters) => void
  onRun: (topic: SavedTopic) => void
  onDelete: (id: string) => void
  onGoFind: () => void
}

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

export function TopicsView({ topics, filters, onAdd, onRun, onDelete, onGoFind }: TopicsViewProps) {
  const [draft, setDraft] = useState<SearchFilters>({
    topic: '',
    subreddit: '',
    sort: filters.sort,
    time: filters.time,
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!draft.topic.trim()) return
    onAdd({ ...draft, topic: draft.topic.trim(), subreddit: draft.subreddit.trim() })
    setDraft({ topic: '', subreddit: '', sort: draft.sort, time: draft.time })
  }

  return (
    <div className="animate-in">
      <div className="hero">
        <div>
          <div className="eyebrow"><Tag size={12} /> Reusable searches</div>
          <h1>Topics you keep coming back to<span style={{ color: 'var(--tertiary)' }}>.</span></h1>
          <p>Save a topic with its filters and run it again in one click.</p>
        </div>
        <div className="hero-side">
          <span>Saved topics</span>
          <strong>{topics.length}</strong>
          <span>Storage</span>
          <strong>This browser</strong>
        </div>
      </div>

      <form className="search-card" onSubmit={handleSubmit}>
        <div className="search-row">
          <label className="field topic-field">
            <span className="field-label"><Tag size={11} /> Topic</span>
            <input
              value={draft.topic}
              onChange={(event) => setDraft((current) => ({ ...current, topic: event.target.value }))}
              placeholder="e.g. customer research on Reddit"
              aria-label="Topic to save"
            />
          </label>
          <label className="field sub-field">
            <span className="field-label">Subreddit</span>
            <input
              value={draft.subreddit}
              onChange={(event) => setDraft((current) => ({ ...current, subreddit: event.target.value }))}
              placeholder="optional"
              aria-label="Subreddit for saved topic"
            />
          </label>
          <label className="field select-field">
            <span className="field-label">Sort</span>
            <select
              value={draft.sort}
              onChange={(event) => setDraft((current) => ({ ...current, sort: event.target.value as SortOption }))}
              aria-label="Default sort for saved topic"
            >
              {sorts.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label className="field select-field">
            <span className="field-label">Window</span>
            <select
              value={draft.time}
              onChange={(event) => setDraft((current) => ({ ...current, time: event.target.value as TimeOption }))}
              aria-label="Default time window for saved topic"
            >
              {times.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <button className="search-button" type="submit" disabled={!draft.topic.trim()}>
            <PlusSign size={14} /> Save topic
          </button>
        </div>
      </form>

      <div className="section-head">
        <div className="section-title">
          <h2>Saved topics</h2>
          {topics.length > 0 && <span className="section-count">{topics.length}</span>}
        </div>
      </div>

      {topics.length === 0 ? (
        <EmptyState
          icon={<Tag size={19} />}
          title="No topics saved"
          description="Add a topic above and it will be ready to run later."
          actions={
            <button className="primary-btn" style={{ flex: '0 0 auto', padding: '0 13px' }} onClick={onGoFind}>
              <Search size={13} /> Find posts instead
            </button>
          }
        />
      ) : (
        <div className="topic-grid">
          {topics.map((topic) => (
            <article className="topic-card" key={topic.id}>
              <div className="topic-card-top">
                <h3>{topic.topic}</h3>
                <button
                  className="topic-delete"
                  onClick={() => onDelete(topic.id)}
                  aria-label={`Delete topic ${topic.topic}`}
                >
                  <Delete size={14} />
                </button>
              </div>
              <p>
                {topic.subreddit ? `r/${topic.subreddit}` : 'All of Reddit'} · {sortLabel(topic.sort)} · {timeLabel(topic.time)}
              </p>
              <div className="topic-meta">
                <span className="topic-pill"><Time size={10} /> {topic.lastRunAt ? `last run ${new Date(topic.lastRunAt).toLocaleDateString()}` : 'not run yet'}</span>
                <span className="topic-pill">saved {new Date(topic.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="topic-actions">
                <button className="primary-btn" onClick={() => onRun(topic)}>
                  <Search size={13} /> Run search
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
