'use client'

import { OctagonXIcon, X } from '@/components/icons'
import { Button } from '@/components/ui/button'

type StatusBannerProps = {
  variant: 'error' | 'warn'
  message: string
  compact?: boolean
  onDismiss?: () => void
}

export function StatusBanner({ variant, message, compact = false, onDismiss }: StatusBannerProps) {
  if (!message) return null
  return (
    <div className={`banner banner-${variant}${compact ? ' compact' : ''}`} role={variant === 'error' ? 'alert' : 'status'}>
      <OctagonXIcon size={15} />
      <div>{message}</div>
      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="ml-auto text-current"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          <X size={15} />
        </Button>
      )}
    </div>
  )
}
