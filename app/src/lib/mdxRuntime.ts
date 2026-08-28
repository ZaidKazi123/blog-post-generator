import { compile, run } from '@mdx-js/mdx'
import rehypeHighlight from 'rehype-highlight'
import * as runtime from 'react/jsx-runtime'
import type { ComponentType } from 'react'

export interface MdxCompileResult {
  Content: ComponentType<Record<string, unknown>> | null
  error: string | null
}

// Compiles + evaluates MDX entirely client-side, mirroring the mdx-js
// playground's approach (compile to a function body, then run it against
// the react/jsx-runtime). This is why raw JSX / exported components in the
// body render for real instead of being faked with a sandboxed subset.
export async function compileMdxSource(source: string): Promise<MdxCompileResult> {
  try {
    const compiled = await compile(source, {
      outputFormat: 'function-body',
      development: false,
      rehypePlugins: [[rehypeHighlight, { ignoreMissing: true }]],
    })
    const { default: Content } = await run(String(compiled), {
      ...runtime,
      baseUrl: import.meta.url,
    })
    return { Content: Content as ComponentType<Record<string, unknown>>, error: null }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return { Content: null, error: message }
  }
}
