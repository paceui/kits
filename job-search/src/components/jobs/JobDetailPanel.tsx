'use client'

import { ArrowUpRight, Bookmark, Loader2, MapPin } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { CompanyMark } from '@/elements/CompanyMark'
import { StatusBanner } from '@/elements/StatusBanner'
import { WorkModeBadge } from '@/elements/WorkModeBadge'
import { postedLabel, stripHtml } from '@/lib/format'
import type { Job } from '@/types/job'

type JobDetailPanelProps = {
  job: Job
  saved: boolean
  loading: boolean
  error: string
  onToggleSave: () => void
}

export function JobDetailPanel({ job, saved, loading, error, onToggleSave }: JobDetailPanelProps) {
  return (
    <Card className="detail-panel py-5" aria-label={`${job.title} at ${job.company}`}>
      <CardContent className="px-5">
        <div className="detail-company">
          <CompanyMark company={job.company} large />
          <div className="detail-company-text">
            <strong>{job.company}</strong>
            <small>{job.industries || 'Job listing'}</small>
          </div>
          <span className="detail-posted">{postedLabel(job.postedAt)}</span>
        </div>

        <h2 className="mb-2 text-xl font-bold leading-snug text-foreground">{job.title}</h2>
        <div className="detail-location"><MapPin size={14} />{job.location}</div>
        <div className="tag-row">
          <WorkModeBadge workMode={job.workMode} />
          {job.employmentType && <Badge variant="secondary" className="rounded-[4px]">{job.employmentType}</Badge>}
          {job.seniority && <Badge variant="secondary" className="rounded-[4px]">{job.seniority}</Badge>}
        </div>

        <div className="detail-actions">
          <Button asChild className="flex-1">
            <a href={job.url} target="_blank" rel="noreferrer">
              Open listing <ArrowUpRight size={15} />
            </a>
          </Button>
          <Button
            type="button"
            variant={saved ? 'secondary' : 'outline'}
            size="icon"
            className={saved ? 'border border-[#c5c7bf] text-foreground' : ''}
            onClick={onToggleSave}
            aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
            aria-pressed={saved}
          >
            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
          </Button>
        </div>

        <Separator className="my-4" />

        <StatusBanner variant="error" message={error} compact />

        <div className="description-head">
          <h3 className="about-heading">Description</h3>
          {loading && <span className="detail-loading"><Loader2 size={13} className="spin" /> Loading…</span>}
        </div>
        <p className="description description-scroll">
          {stripHtml(job.description) || 'Loading job description…'}
        </p>

        {job.jobFunction && (
          <div className="job-facts">
            <span><small>Function</small>{job.jobFunction}</span>
            {job.employmentType && <span><small>Type</small>{job.employmentType}</span>}
            {job.seniority && <span><small>Level</small>{job.seniority}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
