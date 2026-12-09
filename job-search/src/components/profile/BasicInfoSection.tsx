'use client'

import { useId } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FormField } from '@/elements/FormField'
import type { Profile } from '@/types/job'

type BasicInfoFields = Pick<Profile, 'fullName' | 'email' | 'phone' | 'location' | 'headline'>

type BasicInfoSectionProps = {
  values: BasicInfoFields
  onChange: (patch: Partial<BasicInfoFields>) => void
}

export function BasicInfoSection({ values, onChange }: BasicInfoSectionProps) {
  const idPrefix = useId()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[15px]">Basic info</CardTitle>
      </CardHeader>
      <CardContent className="form-grid">
        <FormField label="Full name" htmlFor={`${idPrefix}-name`} spanTwo>
          <Input
            id={`${idPrefix}-name`}
            value={values.fullName}
            onChange={(event) => onChange({ fullName: event.target.value })}
            placeholder="Full name"
          />
        </FormField>
        <FormField label="Email" htmlFor={`${idPrefix}-email`}>
          <Input
            id={`${idPrefix}-email`}
            type="email"
            value={values.email}
            onChange={(event) => onChange({ email: event.target.value })}
            placeholder="Email"
          />
        </FormField>
        <FormField label="Phone" htmlFor={`${idPrefix}-phone`}>
          <Input
            id={`${idPrefix}-phone`}
            value={values.phone}
            onChange={(event) => onChange({ phone: event.target.value })}
            placeholder="Phone"
          />
        </FormField>
        <FormField label="Current location" htmlFor={`${idPrefix}-location`}>
          <Input
            id={`${idPrefix}-location`}
            value={values.location}
            onChange={(event) => onChange({ location: event.target.value })}
            placeholder="City"
          />
        </FormField>
        <FormField label="Headline" htmlFor={`${idPrefix}-headline`}>
          <Input
            id={`${idPrefix}-headline`}
            value={values.headline}
            onChange={(event) => onChange({ headline: event.target.value })}
            placeholder="Current title"
          />
        </FormField>
      </CardContent>
    </Card>
  )
}
