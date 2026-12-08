import type { ReactNode } from 'react'
import { Search } from '@/components/icons'

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description: string
  actions?: ReactNode
}

export function EmptyState({ icon, title, description, actions }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon || <Search size={19} />}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {actions && <div className="empty-actions">{actions}</div>}
    </div>
  )
}
