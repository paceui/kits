import { Badge } from '@/components/ui/badge'
import { workModeKey } from '@/lib/format'
import type { WorkMode } from '@/types/job'

type WorkModeBadgeProps = {
  workMode: WorkMode
}

export function WorkModeBadge({ workMode }: WorkModeBadgeProps) {
  return (
    <Badge className={`rounded-[4px] border-0 work-tag ${workModeKey(workMode)}`}>
      {workMode}
    </Badge>
  )
}
