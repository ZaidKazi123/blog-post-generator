import { useRef } from 'react'

interface Props {
  filename: string
  onNew: () => void
  onImport: (text: string) => void
  onDownload: () => void
}

export function Toolbar({ filename, onNew, onImport, onDownload }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const text = await file.text()
    onImport(text)
  }

  return (
    <header className="toolbar">
      <div className="toolbar__brand">
        <span className="toolbar__mark">postbench</span>
        <span className="toolbar__filename">{filename}</span>
      </div>
      <div className="toolbar__actions">
        <button className="btn" onClick={onNew}>
          New
        </button>
        <button className="btn" onClick={() => fileInput.current?.click()}>
          Import .mdx
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".mdx,.md"
          hidden
          onChange={handleFile}
        />
        <button className="btn btn--primary" onClick={onDownload}>
          Download .mdx
        </button>
      </div>
    </header>
  )
}
