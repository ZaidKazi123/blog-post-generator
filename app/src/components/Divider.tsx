import { useRef } from 'react'

interface Props {
  containerRef: React.RefObject<HTMLElement | null>
  min: number
  maxOffset: number
  onResize: (nextWidth: number) => void
}

export function Divider({ containerRef, min, maxOffset, onResize }: Props) {
  const active = useRef(false)

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault()
    active.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!active.current || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const max = Math.max(min, rect.width - maxOffset)
    const next = Math.min(max, Math.max(min, e.clientX - rect.left))
    onResize(next)
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    active.current = false
    e.currentTarget.releasePointerCapture(e.pointerId)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  return (
    <div
      className="divider"
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize editor and preview"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    />
  )
}
