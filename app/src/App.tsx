import { useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { Toolbar } from './components/Toolbar'
import { FrontmatterForm } from './components/FrontmatterForm'
import { EditorPane } from './components/EditorPane'
import { PreviewPane } from './components/PreviewPane'
import { Divider } from './components/Divider'
import {
  buildMdxFile,
  defaultFrontmatter,
  parseMdxFile,
  type FrontmatterState,
} from './lib/frontmatter'
import { compileMdxSource } from './lib/mdxRuntime'
import { slugify } from './lib/slug'

const STORAGE_KEY = 'postbench:draft:v1'
const WIDTH_KEY = 'postbench:source-width:v1'
const MIN_COLUMN = 320
const DEFAULT_SOURCE_WIDTH = 420

const SEED_BODY = `Every entry starts here. Standard **Markdown** works — headings, lists,
tables, \`inline code\`, fenced code blocks, and links.

## Built-in components

A few components are always available in a post, no import needed — they
come from the site itself, so what renders here is what ships.

<Figure
  src="cover.png"
  alt="Placeholder cover image"
  caption="Drop the real file next to this post once it becomes a folder."
/>

<Steps>
  <Step title="Enumerate wide">Full port range first.</Step>
  <Step title="Set a stall timer">Fifteen minutes is a signal.</Step>
</Steps>

<FadeIn>
The point I want to land after the setup, brought in once it scrolls into view.
</FadeIn>

<Motion animate={{ x: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
  Something that needs to drift — \`Motion\` is just \`motion.div\`.
</Motion>

## Bring your own component too

MDX still lets you export a one-off component when the built-ins aren't
enough — it's defined right here in the post, nowhere else:

export const Callout = ({ children }) => (
  <div style={{
    border: '1px solid #ffb454',
    borderRadius: 8,
    padding: '14px 18px',
    background: 'rgba(255, 180, 84, 0.1)',
  }}>
    {children}
  </div>
)

<Callout>This one only exists in this file.</Callout>
`

interface PersistedState {
  frontmatter: FrontmatterState
  body: string
}

function loadPersisted(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PersistedState
  } catch {
    return null
  }
}

function loadWidth(): number {
  const saved = Number(localStorage.getItem(WIDTH_KEY))
  return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_SOURCE_WIDTH
}

function App() {
  const initial = loadPersisted()
  const [frontmatter, setFrontmatter] = useState<FrontmatterState>(
    initial?.frontmatter ?? defaultFrontmatter(),
  )
  const [body, setBody] = useState<string>(initial?.body ?? SEED_BODY)
  const [Content, setContent] = useState<ComponentType<Record<string, unknown>> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sourceWidth, setSourceWidth] = useState<number>(loadWidth)
  const mainRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ frontmatter, body }))
  }, [frontmatter, body])

  useEffect(() => {
    localStorage.setItem(WIDTH_KEY, String(sourceWidth))
  }, [sourceWidth])

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      const result = await compileMdxSource(body)
      if (cancelled) return
      if (result.error) {
        setError(result.error)
      } else {
        setError(null)
        setContent(() => result.Content)
      }
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [body])

  function handleNew() {
    if (!window.confirm('Start a new post? This clears the current draft.')) return
    setFrontmatter(defaultFrontmatter())
    setBody(SEED_BODY)
  }

  function handleImport(text: string) {
    const { frontmatter: fm, body: b } = parseMdxFile(text)
    setFrontmatter(fm)
    setBody(b)
  }

  function handleDownload() {
    const file = buildMdxFile(frontmatter, body)
    const blob = new Blob([file], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const filename = `${slugify(frontmatter.title) || 'untitled-post'}.mdx`
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const filename = `${slugify(frontmatter.title) || 'untitled-post'}.mdx`

  return (
    <div className="app-shell">
      <Toolbar
        filename={filename}
        onNew={handleNew}
        onImport={handleImport}
        onDownload={handleDownload}
      />
      <main
        className="app-main"
        ref={mainRef}
        style={{ gridTemplateColumns: `${sourceWidth}px 5px 1fr` }}
      >
        <div className="app-column app-column--source">
          <FrontmatterForm value={frontmatter} onChange={setFrontmatter} />
          <EditorPane value={body} onChange={setBody} />
        </div>
        <Divider
          containerRef={mainRef}
          min={MIN_COLUMN}
          maxOffset={MIN_COLUMN}
          onResize={setSourceWidth}
        />
        <div className="app-column app-column--preview">
          <PreviewPane frontmatter={frontmatter} Content={Content} error={error} />
        </div>
      </main>
    </div>
  )
}

export default App
