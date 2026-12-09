'use client'

import { useId } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FormField } from '@/elements/FormField'
import type { Profile, RemoteFilter } from '@/types/job'

type SearchPreferenceFields = Pick<Profile, 'desiredRole' | 'desiredLocation' | 'yearsExperience' | 'workMode'>

type SearchPreferencesSectionProps = {
  values: SearchPreferenceFields
  onChange: (patch: Partial<SearchPreferenceFields>) => void
}

const WORK_MODES: ReadonlyArray<{ value: RemoteFilter; label: string }> = [
  { value: 'all', label: 'Any' },
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'On-site' },
]

export function SearchPreferencesSection({ values, onChange }: SearchPreferencesSectionProps) {
  const idPrefix = useId()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[15px]">Search preferences</CardTitle>
      </CardHeader>
      <CardContent className="form-grid">
        <FormField label="Target role" htmlFor={`${idPrefix}-role`} spanTwo>
          <Input
            id={`${idPrefix}-role`}
            value={values.desiredRole}
            onChange={(event) => onChange({ desiredRole: event.target.value })}
            placeholder="Target role"
          />
        </FormField>
        <FormField label="Target location" htmlFor={`${idPrefix}-target-loc`}>
          <Input
            id={`${idPrefix}-target-loc`}
            value={values.desiredLocation}
            onChange={(event) => onChange({ desiredLocation: event.target.value })}
            placeholder="City or Remote"
          />
        </FormField>
        <FormField label="Years of experience" htmlFor={`${idPrefix}-years`}>
          <Input
            id={`${idPrefix}-years`}
            inputMode="numeric"
            value={values.yearsExperience}
            onChange={(event) => onChange({ yearsExperience: event.target.value.replace(/[^\d]/g, '').slice(0, 2) })}
            placeholder="Years"
          />
        </FormField>
        <FormField label="Work mode" htmlFor={`${idPrefix}-work-mode`} spanTwo>
          <Select
            value={values.workMode}
            onValueChange={(value) => onChange({ workMode: value as RemoteFilter })}
          >
            <SelectTrigger id={`${idPrefix}-work-mode`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WORK_MODES.map((mode) => (
                <SelectItem key={mode.value} value={mode.value}>
                  {mode.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </CardContent>
    </Card>
  )
}
