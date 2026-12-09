'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { plural } from '@/lib/format'
import type { RemoteFilter } from '@/types/job'

type ResultsToolbarProps = {
  visibleCount: number
  hasJobs: boolean
  query: string
  workFilter: 'all' | RemoteFilter
  sortNewest: boolean
  onQueryChange: (value: string) => void
  onWorkFilterChange: (value: 'all' | RemoteFilter) => void
  onToggleSort: () => void
}

const FILTER_OPTIONS: ReadonlyArray<{ value: 'all' | RemoteFilter; label: string }> = [
  { value: 'all', label: 'All types' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
]

export function ResultsToolbar({
  visibleCount,
  hasJobs,
  query,
  workFilter,
  sortNewest,
  onQueryChange,
  onWorkFilterChange,
  onToggleSort,
}: ResultsToolbarProps) {
  const isFiltered = Boolean(query) || workFilter !== 'all'

  return (
    <div className="results-bar">
      <div className="results-title">
        <Badge className="bg-tertiary text-tertiary-foreground tabular-nums">{visibleCount}</Badge>
        <span className="results-sub">
          {plural(visibleCount, 'job')}{isFiltered ? ' matching filters' : ''}
        </span>
      </div>
      <div className="results-actions">
        {hasJobs && (
          <Input
            className="w-44"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Filter results…"
            aria-label="Filter results"
          />
        )}
        <Select
          value={workFilter}
          onValueChange={(value) => onWorkFilterChange(value as 'all' | RemoteFilter)}
        >
          <SelectTrigger className="w-32 bg-card" aria-label="Filter by work mode">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          onClick={onToggleSort}
        >
          {sortNewest ? 'Newest' : 'Oldest'}
        </Button>
      </div>
    </div>
  )
}
