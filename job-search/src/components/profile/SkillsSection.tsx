'use client'

import { useState, type FormEvent } from 'react'
import { Plus, X } from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

type SkillsSectionProps = {
  skills: readonly string[]
  onChange: (skills: string[]) => void
}

export function SkillsSection({ skills, onChange }: SkillsSectionProps) {
  const [skillDraft, setSkillDraft] = useState('')

  function addSkill(event: FormEvent) {
    event.preventDefault()
    const value = skillDraft.trim().replace(/,$/, '')
    if (!value) return
    if (!skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      onChange([...skills, value].slice(0, 40))
    }
    setSkillDraft('')
  }

  function removeSkill(target: string) {
    onChange(skills.filter((value) => value !== target))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-[15px]">Skills</CardTitle>
        <CardAction>
          <Badge variant="secondary" className="tabular-nums">{skills.length}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="skill-editor">
          {skills.map((skill) => (
            <Badge key={skill} variant="secondary" className="rounded-[4px] gap-1.5 py-1 pl-2.5 pr-1.5 font-medium">
              <span>{skill}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="size-4 p-0 text-muted-foreground hover:bg-transparent hover:text-destructive"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
              >
                <X size={12} />
              </Button>
            </Badge>
          ))}
          {skills.length === 0 && (
            <p className="skill-empty">No skills added yet.</p>
          )}
        </div>

        <form onSubmit={addSkill} className="skill-add">
          <Input
            value={skillDraft}
            onChange={(event) => setSkillDraft(event.target.value)}
            placeholder="Skill name"
            aria-label="Add a skill"
          />
          <Button type="submit" variant="outline" disabled={!skillDraft.trim()}>
            <Plus size={14} /> Add
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
