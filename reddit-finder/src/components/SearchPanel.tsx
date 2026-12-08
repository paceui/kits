import type { FormEvent } from 'react'
import type { SearchFilters, SortOption, TimeOption } from '@/types/reddit'
import { Loader2Icon, Search } from '@/components/icons'

type SearchPanelProps = {
  filters: SearchFilters
  onChange: (patch: Partial<SearchFilters>) => void
  onSubmit: () => void
  searching: boolean
  demoMode: boolean
  showSuggestions: boolean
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

const suggestions = ['claude code', 'local-first apps', 'indie hacking', 'design systems', 'ai agents']

export function SearchPanel({
  filters,
  onChange,
  onSubmit,
  searching,
  demoMode,
  showSuggestions,
}: SearchPanelProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="search-card" onSubmit={handleSubmit}>
      <div className="search-row">
        <label className="field topic-field">
          <span className="field-label"><Search size={11} /> Topic or question</span>
          <input
            value={filters.topic}
            onChange={(event) => onChange({ topic: event.target.value })}
            placeholder="e.g. local-first AI tools"
            autoComplete="off"
            aria-label="Topic or question"
          />
        </label>

        <label className="field sub-field">
          <span className="field-label">Subreddit</span>
          <input
            value={filters.subreddit}
            onChange={(event) => onChange({ subreddit: event.target.value })}
            placeholder="optional, e.g. SideProject"
            autoComplete="off"
            aria-label="Subreddit"
          />
        </label>

        <label className="field select-field">
          <span className="field-label">Sort</span>
          <select
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value as SortOption })}
            aria-label="Sort results"
          >
            {sorts.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label className="field select-field">
          <span className="field-label">Window</span>
          <select
            value={filters.time}
            onChange={(event) => onChange({ time: event.target.value as TimeOption })}
            aria-label="Time window"
          >
            {times.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <button className="search-button" type="submit" disabled={searching || !filters.topic.trim()}>
          {searching ? <Loader2Icon size={14} className="spin" /> : <Search size={14} />}
          {searching ? 'Searching' : 'Find posts'}
        </button>
      </div>

      <div className="search-hint">
        <span>{demoMode ? 'Preview mode returns sample threads.' : 'Searches public Reddit posts.'}</span>
        <kbd>Enter</kbd>
      </div>

      {showSuggestions && (
        <div className="suggestions" aria-label="Suggested topics">
          <span>Try</span>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="suggestion-chip"
              onClick={() => onChange({ topic: suggestion })}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </form>
  )
}
