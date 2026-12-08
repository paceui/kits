import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

type FormFieldProps = {
  label: string
  htmlFor?: string
  spanTwo?: boolean
  children: ReactNode
}

export function FormField({ label, htmlFor, spanTwo = false, children }: FormFieldProps) {
  return (
    <div className={spanTwo ? 'field span-2' : 'field'}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}
