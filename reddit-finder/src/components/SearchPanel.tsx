'use client'

import type { KeyboardEvent } from 'react'
import type { SearchFilters, SortOption, TimeOption } from '@/types/reddit'
import { Loader2Icon, Search, X } from '@/components/icons'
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

type SearchPanelProps = {
  filters: SearchFilters
  searching: boolean
  onChange: (patch: Partial<SearchFilters>) => void
  onSubmit: () => void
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

export function SearchPanel({
  filters,
  searching,
  onChange,
  onSubmit,
}: SearchPanelProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') onSubmit()
  }

  return (
    <Card className="mb-3.5 py-2.5">
      <CardContent className="search-panel-grid px-3">
        <div className="relative flex items-center">
          <Search size={16} className="pointer-events-none absolute left-3 text-muted-foreground" />
          <Input
            className="pl-9 pr-9"
            value={filters.topic}
            onChange={(event) => onChange({ topic: event.target.value })}
            onKeyDown={handleKeyDown}
            placeholder="Topic or question"
            autoComplete="off"
            aria-label="Search topic"
          />
          {filters.topic && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="absolute right-2 text-muted-foreground"
              onClick={() => onChange({ topic: '' })}
              aria-label="Clear topic"
            >
              <X size={14} />
            </Button>
          )}
        </div>

        <Input
          value={filters.subreddit}
          onChange={(event) => onChange({ subreddit: event.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Subreddit"
          autoComplete="off"
          aria-label="Search subreddit"
        />

        <Select
          value={filters.sort}
          onValueChange={(value) => onChange({ sort: value as SortOption })}
        >
          <SelectTrigger className="w-full" aria-label="Sort results">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sorts.map((option) => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.time}
          onValueChange={(value) => onChange({ time: value as TimeOption })}
        >
          <SelectTrigger className="w-full" aria-label="Time window">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {times.map((option) => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          className="search-submit-btn"
          onClick={onSubmit}
          disabled={searching || !filters.topic.trim()}
        >
          {searching ? <Loader2Icon size={15} className="spin" /> : <Search size={15} />}
          {searching ? 'Searching…' : 'Find posts'}
        </Button>
        </CardContent>
    </Card>
  )
}
