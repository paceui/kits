import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  subtitle: string
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        <p className="page-sub">{subtitle}</p>
      </div>
      {actions && <div className="head-actions">{actions}</div>}
    </div>
  )
}
