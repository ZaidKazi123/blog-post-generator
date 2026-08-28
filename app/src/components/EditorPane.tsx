import CodeMirror from '@uiw/react-codemirror'
import { markdown } from '@codemirror/lang-markdown'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorView } from '@codemirror/view'
import { useMemo } from 'react'

interface Props {
  value: string
  onChange: (next: string) => void
}

const fixedHeight = EditorView.theme({
  '&': { height: '100%', fontSize: '13.5px' },
  '.cm-scroller': { fontFamily: "'JetBrains Mono', monospace", overflow: 'auto' },
})

export function EditorPane({ value, onChange }: Props) {
  const extensions = useMemo(() => [markdown(), fixedHeight], [])

  return (
    <div className="editor-pane">
      <CodeMirror
        value={value}
        onChange={onChange}
        theme={oneDark}
        extensions={extensions}
        basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }}
        placeholder={'## Write your post here\n\nDrop Markdown, JSX, or `export const Thing = () => <div />` for a live component.'}
      />
    </div>
  )
}
