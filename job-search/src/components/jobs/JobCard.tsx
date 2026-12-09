'use client'

import { Bookmark, MapPin } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CompanyMark } from '@/elements/CompanyMark'
import { WorkModeBadge } from '@/elements/WorkModeBadge'
import { postedLabel } from '@/lib/format'
import type { Job } from '@/types/job'

type JobCardProps = {
  job: Job
  selected: boolean
  saved: boolean
  onSelect: () => void
  onToggleSave: () => void
}

export function JobCard({ job, selected, saved, onSelect, onToggleSave }: JobCardProps) {
  return (
    <Card
      className={`relative cursor-pointer gap-2.5 py-3.5 transition-colors ${selected ? 'border-[#8e9289] bg-[#f8f8f6]' : 'hover:border-[#c6c8c0] hover:bg-[#fafaf9]'}`}
    >
      <CardContent className="px-4">
        <Button
          type="button"
          variant="ghost"
          className="h-auto w-full justify-start items-start gap-3 p-0 text-left font-normal whitespace-normal hover:bg-transparent active:scale-100 after:absolute after:inset-0 after:content-['']"
          onClick={onSelect}
          aria-pressed={selected}
        >
          <CompanyMark company={job.company} />
          <div className="job-card-copy">
            <div className="company-line">
              <span>{job.company}</span>
              <span className="company-separator">·</span>
              <span>{postedLabel(job.postedAt)}</span>
            </div>
            <h3>{job.title}</h3>
            <div className="job-meta">
              <span><MapPin size={13} />{job.location}</span>
              {job.employmentType && <><span className="meta-dot">·</span><span>{job.employmentType}</span></>}
            </div>
          </div>
        </Button>
        <div className="card-bottom">
          <div className="tag-row">
            <WorkModeBadge workMode={job.workMode} />
            {job.seniority && <Badge variant="secondary" className="rounded-[4px]">{job.seniority}</Badge>}
          </div>
          <Button
            type="button"
            variant={saved ? 'secondary' : 'ghost'}
            size="icon-sm"
            className={`relative z-10 ${saved ? 'text-foreground' : 'text-muted-foreground'}`}
            onClick={onToggleSave}
            aria-label={saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title} at ${job.company}`}
            aria-pressed={saved}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
