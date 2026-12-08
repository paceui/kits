import type { Profile } from '@/types/job'

export function emptyProfile(): Profile {
  return {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    headline: '',
    summary: '',
    skills: [],
    links: { linkedin: '', github: '', portfolio: '' },
    yearsExperience: '',
    education: '',
    experience: '',
    desiredRole: '',
    desiredLocation: '',
    workMode: 'all',
  }
}

export function normalizeProfile(value: Partial<Profile> | null | undefined): Profile {
  const base = emptyProfile()
  if (!value || typeof value !== 'object') return base

  return {
    fullName: typeof value.fullName === 'string' ? value.fullName : base.fullName,
    email: typeof value.email === 'string' ? value.email : base.email,
    phone: typeof value.phone === 'string' ? value.phone : base.phone,
    location: typeof value.location === 'string' ? value.location : base.location,
    headline: typeof value.headline === 'string' ? value.headline : base.headline,
    summary: typeof value.summary === 'string' ? value.summary : base.summary,
    skills: Array.isArray(value.skills)
      ? value.skills.filter((skill): skill is string => typeof skill === 'string').slice(0, 40)
      : base.skills,
    links: {
      linkedin: typeof value.links?.linkedin === 'string' ? value.links.linkedin : base.links.linkedin,
      github: typeof value.links?.github === 'string' ? value.links.github : base.links.github,
      portfolio: typeof value.links?.portfolio === 'string' ? value.links.portfolio : base.links.portfolio,
    },
    yearsExperience: typeof value.yearsExperience === 'string' ? value.yearsExperience : base.yearsExperience,
    education: typeof value.education === 'string' ? value.education : base.education,
    experience: typeof value.experience === 'string' ? value.experience : base.experience,
    desiredRole: typeof value.desiredRole === 'string' ? value.desiredRole : base.desiredRole,
    desiredLocation: typeof value.desiredLocation === 'string' ? value.desiredLocation : base.desiredLocation,
    workMode: ['all', 'remote', 'hybrid', 'onsite'].includes(value.workMode || '')
      ? (value.workMode as Profile['workMode'])
      : base.workMode,
  }
}
