import type { ParsedProfile, ProfileLinks, RemoteFilter } from '@/types/job'

const ROLE_WORDS =
  /\b(engineer|developer|designer|manager|analyst|scientist|consultant|architect|researcher|marketer|writer|editor|director|lead|specialist|strategist|producer|administrator|coordinator|founder|intern)\b/i

const US_STATES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
])

const CA_PROVINCES = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT'])

const REGION_NAMES = new Set([
  'united states', 'united states of america', 'usa', 'us', 'canada', 'united kingdom', 'uk',
  'england', 'scotland', 'wales', 'ireland', 'germany', 'france', 'spain', 'portugal',
  'netherlands', 'belgium', 'switzerland', 'austria', 'sweden', 'norway', 'denmark', 'finland',
  'poland', 'czech republic', 'czechia', 'italy', 'greece', 'turkey', 'israel', 'india',
  'pakistan', 'bangladesh', 'singapore', 'malaysia', 'indonesia', 'philippines', 'vietnam',
  'thailand', 'japan', 'south korea', 'china', 'hong kong', 'taiwan', 'australia', 'new zealand',
  'brazil', 'argentina', 'chile', 'colombia', 'mexico', 'south africa', 'nigeria', 'kenya',
  'egypt', 'united arab emirates', 'uae', 'saudi arabia', 'remote',
])

const TECH_TERMS = new Set([
  'react', 'typescript', 'javascript', 'python', 'java', 'node', 'node.js', 'next.js', 'vue',
  'angular', 'svelte', 'graphql', 'sql', 'aws', 'gcp', 'azure', 'docker', 'kubernetes',
  'figma', 'design', 'product', 'engineering', 'marketing', 'sales', 'data', 'analytics',
])

const SKILL_CATALOG = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express', 'Vue', 'Nuxt',
  'Angular', 'Svelte', 'SvelteKit', 'HTML', 'CSS', 'Sass', 'Tailwind CSS', 'Redux',
  'GraphQL', 'REST', 'Python', 'Django', 'Flask', 'FastAPI', 'Ruby', 'Rails', 'Java',
  'Spring', 'Kotlin', 'Swift', 'Go', 'Rust', 'C++', 'C#', '.NET', 'PHP', 'Laravel', 'SQL',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Prisma', 'Drizzle', 'AWS', 'GCP', 'Azure',
  'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Git', 'GitHub Actions', 'Figma', 'Sketch',
  'Adobe XD', 'Design Systems', 'Accessibility', 'User Research', 'Prototyping',
  'Product Design', 'UX Design', 'UI Design', 'Interaction Design', 'Framer', 'Webflow',
  'SEO', 'Analytics', 'Machine Learning', 'AI', 'LLM', 'TensorFlow', 'PyTorch', 'Pandas',
  'NumPy', 'Data Analysis', 'Tableau', 'Power BI', 'Agile', 'Scrum', 'Jira', 'Notion',
  'Product Management', 'Project Management', 'Leadership', 'Communication', 'Marketing',
  'Content Marketing', 'Salesforce', 'HubSpot', 'Stripe', 'Shopify', 'Firebase', 'Supabase',
  'Vercel', 'Playwright', 'Jest', 'Vitest', 'Cypress', 'React Native', 'Flutter', 'Expo',
]

type SectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'

const SECTION_PATTERNS: ReadonlyArray<{ key: SectionKey; re: RegExp }> = [
  { key: 'summary', re: /^(professional\s+)?(summary|profile|about|objective|overview)\b/i },
  { key: 'experience', re: /^(work\s+)?(experience|employment|work\s+history|professional\s+experience)\b/i },
  { key: 'education', re: /^education\b/i },
  { key: 'skills', re: /^(technical\s+)?(skills|core\s+competencies|technologies|tools|expertise)\b/i },
  { key: 'projects', re: /^(selected\s+)?projects\b/i },
  { key: 'certifications', re: /^(certifications|certificates|licenses)\b/i },
]

function unique(values: string[]): string[] {
  const seen = new Set<string>()
  return values.filter((value) => {
    const key = value.toLowerCase()
    if (!value || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function normalizeLines(text: string): string[] {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())

  const cleaned: string[] = []
  for (const line of lines) {
    if (/^--\s*\d+\s+of\s+\d+\s*--$/i.test(line)) continue
    if (line === '' && cleaned[cleaned.length - 1] === '') continue
    cleaned.push(line)
  }
  return cleaned
}

function matchSection(line: string): SectionKey | null {
  const cleaned = line.replace(/[:•\-\u2013\u2014|]+$/g, '').trim()
  if (!cleaned || cleaned.length > 64) return null
  const found = SECTION_PATTERNS.find((section) => section.re.test(cleaned))
  return found?.key ?? null
}

function getSection(lines: string[], key: SectionKey): string {
  for (let index = 0; index < lines.length; index += 1) {
    const currentLine = lines[index]
    if (currentLine === undefined || matchSection(currentLine) !== key) continue

    const inline = currentLine.split(':').slice(1).join(':').trim()
    const collected = inline ? [inline] : []

    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      const line = lines[cursor]
      if (line === undefined) break
      if (matchSection(line)) break
      if (!line) {
        if (collected.length > 0) break
        continue
      }
      if (/^(page|curriculum vitae|resume)\b/i.test(line)) continue
      collected.push(line)
      if (collected.join(' ').length > 900) break
      if (collected.length >= 12) break
    }

    return collected.join('\n').trim()
  }
  return ''
}

function isKnownRegion(value: string): boolean {
  const region = value.replace(/[.]/g, '').trim()
  if (!region) return false
  if (region.length === 2) {
    const code = region.toUpperCase()
    return US_STATES.has(code) || CA_PROVINCES.has(code)
  }
  return REGION_NAMES.has(region.toLowerCase())
}

function extractLocation(lines: string[]): string {
  const locationPattern =
    /([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2}),\s*([A-Za-z][A-Za-z.' -]{1,28})/

  for (const line of lines.slice(0, 16)) {
    if (/university|college|school|skills|experience|education|summary|profile/i.test(line)) continue
    const match = line.match(locationPattern)
    if (!match || !match[1] || !match[2]) continue
    const city = match[1].trim()
    const region = match[2].trim()
    if (TECH_TERMS.has(city.toLowerCase()) || TECH_TERMS.has(region.toLowerCase())) continue
    if (!isKnownRegion(region)) continue
    return `${city}, ${region}`
  }

  for (const line of lines.slice(0, 12)) {
    if (line.length > 72) continue
    if (!/\b(remote|hybrid|on-?site)\b/i.test(line)) continue
    if (!/experience|skills|summary/i.test(line)) {
      const mode = line.match(/\b(remote|hybrid|on-?site)\b/i)?.[1] ?? ''
      if (mode) return mode.replace(/^./, (character) => character.toUpperCase())
    }
  }

  return ''
}

function titleCaseIfNeeded(value: string): string {
  if (value !== value.toUpperCase()) return value
  return value
    .toLowerCase()
    .replace(/\b[a-z]/g, (character) => character.toUpperCase())
    .replace(/\b(Mc)([a-z])/g, (_, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`)
}

function looksLikeName(line: string, location: string): boolean {
  const value = line.replace(/^(name|full name)\s*:\s*/i, '').trim()
  if (!value || value.length > 52) return false
  if (/[@\d/\\]|https?:|linkedin|github|resume|curriculum|vitae/i.test(value)) return false
  if (/[,;]/.test(value)) return false
  if (ROLE_WORDS.test(value)) return false
  if (location && value.toLowerCase().includes(location.toLowerCase())) return false

  const words = value.split(/\s+/)
  if (words.length < 2 || words.length > 4) return false
  return words.every((word) => /^[A-Z][A-Za-z'’.-]*$/.test(word) || /^[A-Z]{2,}$/.test(word))
}

function extractName(lines: string[], location: string): string {
  for (const line of lines.slice(0, 18)) {
    for (const part of line.split(/\s*[|•·]\s*/)) {
      if (looksLikeName(part, location)) return titleCaseIfNeeded(part.trim())
    }
  }
  return ''
}

function extractHeadline(lines: string[], name: string, location: string): string {
  for (const line of lines.slice(0, 18)) {
    if (line === name) continue
    if (location && line.toLowerCase().includes(location.toLowerCase())) continue
    if (/@|https?:|linkedin|github/i.test(line)) continue
    if (matchSection(line)) continue
    if (line.length < 8 || line.length > 110) continue
    if (!ROLE_WORDS.test(line)) continue
    return line.replace(/^[•|·-]\s*/, '').trim()
  }
  return ''
}

function firstParagraph(lines: string[], contactValues: string[]): string {
  const candidates: string[] = []
  for (const line of lines.slice(3, 24)) {
    if (!line || line.length < 55) continue
    if (matchSection(line)) continue
    if (/@|https?:|linkedin|github/i.test(line)) continue
    if (contactValues.some((value) => value && line.includes(value))) continue
    candidates.push(line)
    if (candidates.length >= 3) break
  }
  return candidates.join(' ')
}

function extractSummary(lines: string[], contactValues: string[]): string {
  const section = getSection(lines, 'summary')
  if (section) return section.replace(/\n+/g, ' ').slice(0, 900)
  return firstParagraph(lines, contactValues).slice(0, 900)
}

function extractSkills(text: string, lines: string[]): string[] {
  const section = getSection(lines, 'skills')
  const fromSection = section
    ? section
        .split(/[\n,|•·;]+/)
        .map((value) =>
          value
            .replace(/^[-*]\s*/, '')
            .replace(/^[A-Za-z /&+#.-]{2,30}:\s*/, '')
            .trim(),
        )
        .filter((value) => value.length >= 2 && value.length <= 42)
        .filter((value) => !/^(skills|technical skills|core competencies|technologies|tools)$/i.test(value))
        .filter((value) => !/\b(years?|experience|education)\b/i.test(value))
    : []

  const lowerText = text.toLowerCase()
  const fromCatalog = SKILL_CATALOG.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`).test(lowerText)
  })

  return unique([...fromSection, ...fromCatalog]).slice(0, 28)
}

function extractUrls(text: string): string[] {
  const fullUrls = [...text.matchAll(/(?:https?:\/\/|www\.)[^\s<>()]+/gi)]
    .map((match) => match[0].replace(/[.,;:)\]]+$/g, ''))
    .map((url) => (url.startsWith('http') ? url : `https://${url}`))

  const bareSocial = [...text.matchAll(/(?:linkedin\.com\/in|github\.com)\/[A-Za-z0-9_./-]+/gi)]
    .map((match) => `https://${match[0].replace(/[.,;:)\]]+$/g, '')}`)

  const bareDomains = [
    ...text.matchAll(
      /(^|[\s|•·,])((?:[a-z0-9-]+\.)+(?:com|dev|io|me|co|design|app|ai|net|org|xyz)(?:\/[^\s|,)]*)?)/gi,
    ),
  ]
    .map((match) => (match[2] ? `https://${match[2].replace(/[.,;:)\]]+$/g, '')}` : ''))
    .filter((url) => Boolean(url) && !/linkedin\.com|github\.com/i.test(url))

  return unique([...fullUrls, ...bareSocial, ...bareDomains])
}

function extractLinks(text: string): ProfileLinks {
  const urls = extractUrls(text)
  const linkedin = urls.find((url) => /linkedin\.com\/in\//i.test(url)) ?? ''
  const github = urls.find((url) => /github\.com\//i.test(url)) ?? ''
  const portfolio = urls.find((url) => url !== linkedin && url !== github) ?? ''
  return { linkedin, github, portfolio }
}

function extractYears(text: string, experienceSection: string): string {
  const explicit = text.match(
    /(\d{1,2})\+?\s*(?:years|yrs)\s*(?:of\s*)?(?:professional\s+)?(?:experience|exp)\b/i,
  )
  if (explicit?.[1]) return String(Math.min(50, Number(explicit[1])))

  const currentYear = new Date().getFullYear()
  const years = [...(experienceSection || text).matchAll(/\b(19|20)\d{2}\b/g)]
    .map((match) => Number(match[0]))
    .filter((year) => year >= 1990 && year <= currentYear)

  if (years.length < 2) return ''
  return String(Math.max(0, Math.min(50, currentYear - Math.min(...years))))
}

function extractDesiredRole(lines: string[], headline: string): string {
  if (headline && ROLE_WORDS.test(headline)) return headline

  for (const line of lines.slice(0, 30)) {
    const match = line.match(/(?:target\s+role|desired\s+role|seeking|looking\s+for)\s*:?\s*(.+)/i)
    if (match?.[1]) return match[1].replace(/^[•|·-]\s*/, '').trim().slice(0, 110)
  }

  return headline
}

function extractWorkMode(text: string): RemoteFilter {
  const head = text.slice(0, 3_000)
  if (/\bremote\b/i.test(head)) return 'remote'
  if (/\bhybrid\b/i.test(head)) return 'hybrid'
  if (/\bon-?site\b/i.test(head)) return 'onsite'
  return 'all'
}

function extractEducation(lines: string[]): string {
  const section = getSection(lines, 'education')
  if (!section) return ''
  return section.replace(/\n+/g, ' · ').slice(0, 320)
}

function extractExperience(lines: string[]): string {
  const section = getSection(lines, 'experience')
  if (!section) return ''
  return section.replace(/\n+/g, ' · ').slice(0, 700)
}

export interface ParseResumeOptions {
  pages?: number
}

export function parseResumeText(text: string, options: ParseResumeOptions = {}): ParsedProfile {
  const rawText = text || ''
  const pages = options.pages ?? 0
  const lines = normalizeLines(rawText)
  const location = extractLocation(lines)
  const fullName = extractName(lines, location)
  const email = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? ''
  const phone =
    rawText.match(/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/)?.[0]?.trim() ?? ''
  const headline = extractHeadline(lines, fullName, location)
  const summary = extractSummary(lines, [fullName, email, phone, location])
  const skills = extractSkills(rawText, lines)
  const links = extractLinks(rawText)
  const experience = extractExperience(lines)
  const education = extractEducation(lines)
  const yearsExperience = extractYears(rawText, experience)
  const desiredRole = extractDesiredRole(lines, headline)
  const desiredLocation = location
  const workMode = extractWorkMode(rawText)

  return {
    fullName,
    email,
    phone,
    location,
    headline,
    summary,
    skills,
    links,
    yearsExperience,
    desiredRole,
    desiredLocation,
    workMode,
    education,
    experience,
    parsed: {
      pages,
      characters: rawText.length,
      fields: {
        fullName: Boolean(fullName),
        email: Boolean(email),
        phone: Boolean(phone),
        location: Boolean(location),
        headline: Boolean(headline),
        summary: Boolean(summary),
        skills: skills.length > 0,
        links: Boolean(links.linkedin || links.github || links.portfolio),
        yearsExperience: Boolean(yearsExperience),
      },
    },
  }
}
