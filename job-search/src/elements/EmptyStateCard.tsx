import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'

type EmptyStateCardProps = {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyStateCard({ title, description, action }: EmptyStateCardProps) {
  return (
    <Card className="border-dashed py-10">
      <CardContent className="flex flex-col items-center justify-center text-center">
        <h3 className="text-base font-semibold text-foreground mb-1.5">{title}</h3>
        <p className="max-w-sm text-sm text-muted-foreground mb-3">{description}</p>
        {action}
      </CardContent>
    </Card>
  )
}
