'use client'

import { BriefcaseBusiness, Loader2, MapPin, Search, X } from '@/components/icons'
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
import type { SearchDraft } from '@/lib/search'
import type { RemoteFilter } from '@/types/job'

type JobSearchBarProps = {
  draft: SearchDraft
  searching: boolean
  onChange: (patch: Partial<SearchDraft>) => void
  onSubmit: () => void
}

export function JobSearchBar({ draft, searching, onChange, onSubmit }: JobSearchBarProps) {
  return (
    <Card className="mb-3.5 py-2.5">
      <CardContent className="search-panel-grid px-3">
        <div className="relative flex items-center">
          <Search size={16} className="pointer-events-none absolute left-3 text-muted-foreground" />
          <Input
            className="pl-9 pr-9"
            value={draft.query}
            onChange={(event) => onChange({ query: event.target.value })}
            onKeyDown={(event) => { if (event.key === 'Enter') onSubmit() }}
            placeholder="Role or keyword"
            aria-label="Search role"
          />
          {draft.query && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="absolute right-2 text-muted-foreground"
              onClick={() => onChange({ query: '' })}
              aria-label="Clear role"
            >
              <X size={14} />
            </Button>
          )}
        </div>

        <div className="relative flex items-center">
          <MapPin size={15} className="pointer-events-none absolute left-3 text-muted-foreground" />
          <Input
            className="pl-9"
            value={draft.location}
            onChange={(event) => onChange({ location: event.target.value })}
            placeholder="Location"
            aria-label="Search location"
          />
        </div>

        <Select
          value={draft.remote}
          onValueChange={(value) => onChange({ remote: value as RemoteFilter })}
        >
          <SelectTrigger className="w-full" aria-label="Work arrangement">
            <BriefcaseBusiness size={15} className="text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any mode</SelectItem>
            <SelectItem value="remote">Remote</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
            <SelectItem value="onsite">On-site</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={String(draft.pages)}
          onValueChange={(value) => onChange({ pages: Number(value) })}
        >
          <SelectTrigger className="w-full" aria-label="Result count">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">10 results</SelectItem>
            <SelectItem value="2">20 results</SelectItem>
            <SelectItem value="3">30 results</SelectItem>
            <SelectItem value="4">40 results</SelectItem>
          </SelectContent>
        </Select>

        <Button
          type="button"
          className="search-submit-btn"
          onClick={onSubmit}
          disabled={searching || !draft.query.trim()}
        >
          {searching ? <Loader2 size={15} className="spin" /> : <Search size={15} />}
          {searching ? 'Searching…' : 'Search'}
        </Button>
      </CardContent>
    </Card>
  )
}
