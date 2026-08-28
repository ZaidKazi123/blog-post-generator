import { load as loadYaml } from 'js-yaml'

export interface FrontmatterState {
  title: string
  date: string
  summary: string
  tags: string[]
  draft: boolean
  journey: string
  part: string
}

export function defaultFrontmatter(): FrontmatterState {
  const today = new Date().toISOString().slice(0, 10)
  return {
    title: '',
    date: today,
    summary: '',
    tags: [],
    draft: false,
    journey: '',
    part: '',
  }
}

// Quote a scalar only when a bare YAML value would be ambiguous or unsafe.
function yamlScalar(value: string): string {
  if (value === '') return '""'
  if (/^\s|\s$/.test(value)) return JSON.stringify(value)
  if (/^[-?:,[\]{}#&*!|>'"%@`]/.test(value)) return JSON.stringify(value)
  if (/: |:$/.test(value) || value.includes('#')) return JSON.stringify(value)
  return value
}

export function buildFrontmatter(fm: FrontmatterState): string {
  const lines: string[] = ['---']
  lines.push(`title: ${yamlScalar(fm.title.trim())}`)
  lines.push(`date: ${fm.date.trim()}`)
  if (fm.summary.trim()) lines.push(`summary: ${yamlScalar(fm.summary.trim())}`)
  const tags = fm.tags.map((t) => t.trim()).filter(Boolean)
  if (tags.length) lines.push(`tags: [${tags.map((t) => JSON.stringify(t)).join(', ')}]`)
  if (fm.draft) lines.push('draft: true')
  if (fm.journey.trim()) {
    lines.push(`journey: ${yamlScalar(fm.journey.trim())}`)
    if (fm.part.trim()) lines.push(`part: ${fm.part.trim()}`)
  }
  lines.push('---')
  return lines.join('\n')
}

export function buildMdxFile(fm: FrontmatterState, body: string): string {
  return `${buildFrontmatter(fm)}\n\n${body.replace(/^\n+/, '').trimEnd()}\n`
}

export function parseMdxFile(raw: string): { frontmatter: FrontmatterState; body: string } {
  const fm = defaultFrontmatter()
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!match) return { frontmatter: fm, body: raw.replace(/^\n+/, '') }

  const body = raw.slice(match[0].length).replace(/^\n+/, '')
  let parsed: Record<string, unknown> = {}
  try {
    parsed = (loadYaml(match[1]) as Record<string, unknown>) ?? {}
  } catch {
    return { frontmatter: fm, body }
  }

  if (typeof parsed.title === 'string') fm.title = parsed.title
  if (parsed.date instanceof Date) fm.date = parsed.date.toISOString().slice(0, 10)
  else if (typeof parsed.date === 'string') fm.date = parsed.date
  if (typeof parsed.summary === 'string') fm.summary = parsed.summary
  if (Array.isArray(parsed.tags)) fm.tags = parsed.tags.map(String)
  if (typeof parsed.draft === 'boolean') fm.draft = parsed.draft
  if (typeof parsed.journey === 'string') fm.journey = parsed.journey
  if (parsed.part !== undefined && parsed.part !== null) fm.part = String(parsed.part)

  return { frontmatter: fm, body }
}
