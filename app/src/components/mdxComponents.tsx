import React, { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

// Components available in every post's preview without an import/export —
// this mirrors the site's own MDXProvider scope, so what you see here is
// what the real build will render.

const isRemoteSrc = (src: string) => /^(https?:)?\/\//.test(src) || src.startsWith('data:')

interface FigureProps {
  src: string
  alt: string
  caption?: string
  priority?: boolean
}

function ImagePlaceholderIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="10" r="1.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 17l5.5-5.5a1.5 1.5 0 0 1 2.12 0L15 15m2-2 2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Figure({ src, alt, caption, priority }: FigureProps) {
  return (
    <figure className="mdx-figure">
      {isRemoteSrc(src) ? (
        <img src={src} alt={alt} className="mdx-figure__img" />
      ) : (
        <div className="mdx-figure__placeholder" role="img" aria-label={alt}>
          <ImagePlaceholderIcon />
          <span className="mdx-figure__placeholder-name">{src}</span>
          {priority && <span className="mdx-figure__priority">priority</span>}
        </div>
      )}
      {caption && <figcaption className="mdx-figure__caption">{caption}</figcaption>}
    </figure>
  )
}

interface StepProps {
  title?: string
  index?: number
  children: ReactNode
}

export function Step({ title, index, children }: StepProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="mdx-step"
      initial={reduce ? undefined : { opacity: 0, y: 16 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <div className="mdx-step__number">{index}</div>
      <div className="mdx-step__body">
        {title && <div className="mdx-step__title">{title}</div>}
        <div className="mdx-step__content">{children}</div>
      </div>
    </motion.div>
  )
}

export function Steps({ children }: { children: ReactNode }) {
  const items = React.Children.toArray(children)
  return (
    <div className="mdx-steps">
      {items.map((child, i) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<StepProps>, { index: i + 1, key: i })
          : child,
      )}
    </div>
  )
}

export function FadeIn({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className="mdx-fadein">{children}</div>
  return (
    <motion.div
      className="mdx-fadein"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// The escape hatch — literally motion.div, so any Framer Motion prop works.
export const Motion = motion.div

export function Chip({ children }: { children: ReactNode }) {
  return <span className="mdx-chip">{children}</span>
}

export function Square() {
  return <div className="mdx-square" aria-hidden />
}

export function Demo({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="mdx-demo">
      {label && <div className="mdx-demo__label">{label}</div>}
      <div className="mdx-demo__stage">{children}</div>
    </div>
  )
}

interface CounterProps {
  to: number
  suffix?: string
}

// Renders the real target number immediately (so it's correct with no JS),
// then — only once in view and only if motion is allowed — rewinds to 0
// and imperatively animates the text back up to it.
export function Counter({ to, suffix = '' }: CounterProps) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })
  const [value, setValue] = useState(to)

  useEffect(() => {
    if (reduce || !isInView) return
    setValue(0)
    const controls = animate(0, to, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (v) => setValue(Math.round(v)),
    })
    return () => controls.stop()
  }, [isInView, reduce, to])

  return (
    <span ref={ref} className="mdx-counter">
      {value}
      {suffix}
    </span>
  )
}

export const mdxComponents = { Figure, Steps, Step, FadeIn, Motion, Chip, Square, Demo, Counter }
