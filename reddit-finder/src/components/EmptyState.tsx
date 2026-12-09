import type { ReactNode } from 'react'
import { Search } from '@/components/icons'
import { Card, CardContent } from '@/components/ui/card'

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description: string
  actions?: ReactNode
}

export function EmptyState({ icon, title, description, actions }: EmptyStateProps) {
  return (
    <Card className="border-dashed py-10">
      <CardContent className="flex flex-col items-center justify-center text-center">
        <span className="empty-icon">{icon || <Search size={19} />}</span>
        <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
        <p className="max-w-sm text-sm text-muted-foreground mb-3">{description}</p>
        {actions && <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div>}
      </CardContent>
    </Card>
  )
}
