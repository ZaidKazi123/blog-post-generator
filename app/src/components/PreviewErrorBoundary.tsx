import { Component } from 'react'
import type { ReactNode } from 'react'

interface Props {
  resetKey: unknown
  children: ReactNode
}

interface State {
  error: Error | null
}

// A bad or unknown component reference in the pasted MDX must never take
// down the whole editor — this isolates the render crash to the preview
// pane so the frontmatter form and body editor stay usable.
export class PreviewErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="preview-pane__error">
          <strong>Preview couldn't render</strong>
          <pre>{this.state.error.message}</pre>
        </div>
      )
    }
    return this.props.children
  }
}
