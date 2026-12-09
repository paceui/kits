'use client'

import { useId } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FormField } from '@/elements/FormField'
import type { Profile, ProfileLinks } from '@/types/job'

type BackgroundFields = Pick<Profile, 'summary' | 'experience' | 'education' | 'links'>

type BackgroundLinksSectionProps = {
  values: BackgroundFields
  onChange: (patch: Partial<BackgroundFields>) => void
}

export function BackgroundLinksSection({ values, onChange }: BackgroundLinksSectionProps) {
  const idPrefix = useId()

  function updateLink(key: keyof ProfileLinks, value: string) {
    onChange({ links: { ...values.links, [key]: value } })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[15px]">Background &amp; links</CardTitle>
      </CardHeader>
      <CardContent className="form-grid">
        <FormField label="Summary" htmlFor={`${idPrefix}-summary`} spanTwo>
          <Textarea
            id={`${idPrefix}-summary`}
            rows={3}
            value={values.summary}
            onChange={(event) => onChange({ summary: event.target.value })}
            placeholder="Short summary"
          />
        </FormField>
        <FormField label="Experience" htmlFor={`${idPrefix}-exp`} spanTwo>
          <Textarea
            id={`${idPrefix}-exp`}
            rows={3}
            value={values.experience}
            onChange={(event) => onChange({ experience: event.target.value })}
            placeholder="Experience"
          />
        </FormField>
        <FormField label="Education" htmlFor={`${idPrefix}-edu`} spanTwo>
          <Textarea
            id={`${idPrefix}-edu`}
            rows={2}
            value={values.education}
            onChange={(event) => onChange({ education: event.target.value })}
            placeholder="Education"
          />
        </FormField>
        <FormField label="LinkedIn" htmlFor={`${idPrefix}-linkedin`}>
          <Input
            id={`${idPrefix}-linkedin`}
            value={values.links.linkedin}
            onChange={(event) => updateLink('linkedin', event.target.value)}
            placeholder="URL"
          />
        </FormField>
        <FormField label="GitHub" htmlFor={`${idPrefix}-github`}>
          <Input
            id={`${idPrefix}-github`}
            value={values.links.github}
            onChange={(event) => updateLink('github', event.target.value)}
            placeholder="URL"
          />
        </FormField>
        <FormField label="Portfolio" htmlFor={`${idPrefix}-portfolio`} spanTwo>
          <Input
            id={`${idPrefix}-portfolio`}
            value={values.links.portfolio}
            onChange={(event) => updateLink('portfolio', event.target.value)}
            placeholder="URL"
          />
        </FormField>
      </CardContent>
    </Card>
  )
}
