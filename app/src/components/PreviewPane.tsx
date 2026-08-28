import type { ComponentType } from 'react'
import type { FrontmatterState } from '../lib/frontmatter'
import { slugify } from '../lib/slug'
import { mdxComponents } from './mdxComponents'
import { PreviewErrorBoundary } from './PreviewErrorBoundary'

interface Props {
  frontmatter: FrontmatterState
  Content: ComponentType<Record<string, unknown>> | null
  error: string | null
}

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  if (Number.isNaN(d.getTime())) return date
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function PreviewPane({ frontmatter, Content, error }: Props) {
  const slug = slugify(frontmatter.title) || 'untitled-post'
  const path = frontmatter.journey.trim()
    ? `/blog/journey/${slugify(frontmatter.journey)}`
    : `/blog/${slug}`

  return (
    <div className="preview-pane">
      <div className="preview-pane__bar">
        <span className="live-dot" aria-hidden />
        <span className="preview-pane__live-label">live</span>
        <span className="preview-pane__url">{path}</span>
      </div>

      {error && (
        <div className="preview-pane__error">
          <strong>MDX didn't compile</strong>
          <pre>{error}</pre>
        </div>
      )}

      <div className="paper">
        <article className="article">
          {frontmatter.draft && <span className="chip chip--draft">DRAFT</span>}

          {frontmatter.journey.trim() && (
            <div className="article__journey">
              {frontmatter.journey}
              {frontmatter.part.trim() && <span> · Part {frontmatter.part}</span>}
            </div>
          )}

          <h1 className="article__title">{frontmatter.title.trim() || 'Untitled post'}</h1>

          <div className="article__meta">
            {formatDate(frontmatter.date)}
            {frontmatter.tags.filter(Boolean).length > 0 && (
              <>
                <span className="article__meta-dot">·</span>
                {frontmatter.tags
                  .filter(Boolean)
                  .map((t) => (
                    <span className="chip chip--tag" key={t}>
                      {t}
                    </span>
                  ))}
              </>
            )}
          </div>

          {frontmatter.summary.trim() && <p className="article__summary">{frontmatter.summary}</p>}

          <div className="article__body">
            {Content && (
              <PreviewErrorBoundary resetKey={Content}>
                <Content components={mdxComponents} />
              </PreviewErrorBoundary>
            )}
          </div>
        </article>
      </div>
    </div>
  )
}
