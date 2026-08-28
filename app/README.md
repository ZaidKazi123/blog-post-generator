# Postbench

A local MDX editor for writing blog posts: fill in the frontmatter fields,
write the body in Markdown/MDX, see it rendered live exactly as it'll look
on the site, and download a finished `.mdx` file to drop into
`content/blog/`.

## Run it

```bash
npm install
npm run dev
```

Open the printed `localhost` URL. Your draft autosaves to the browser's
local storage as you type, so refreshing or closing the tab won't lose it.

## Using it

- **Frontmatter** — the left panel has fields for `title`, `date`,
  `summary`, `tags`, `draft`, and `journey`/`part`, matching the schema in
  `how-to-add-a-post.mdx`.
- **Body** — write Markdown as usual. A few components are always available
  with no import, matching what the real site provides:
  - `<Figure src="cover.png" alt="..." caption="..." priority />` — shows a
    placeholder card for local filenames (since the actual file only exists
    once you place it next to the post); a `http(s)://` or `data:` src
    renders as a real image.
  - `<Steps><Step title="...">...</Step></Steps>` — auto-numbered sequence.
  - `<FadeIn>...</FadeIn>` — fades content in on scroll.
  - `<Motion animate={{...}} transition={{...}}>` — raw `motion.div`, any
    Framer Motion prop works.

  You can still export a one-off component scoped to just that post:

  ```mdx
  export const Callout = ({ children }) => (
    <div style={{ border: '1px solid orange', padding: 12 }}>{children}</div>
  )

  <Callout>Rendered live in the preview, not simulated.</Callout>
  ```

- **Preview** — the right panel is a live compile of your MDX (via
  `@mdx-js/mdx` running in the browser), styled to match the published
  article layout, including the draft chip and journey badge. A compile
  error shows in a banner without blanking out your last good render. Drag
  the divider between the editor and preview to resize either side; the
  width is remembered.
- **Import .mdx** — load an existing post back in to keep editing it.
- **Download .mdx** — writes out the frontmatter + body as one file, named
  from the title's slug.

## Build

```bash
npm run build
```

Outputs a static `dist/` you can host anywhere, or just keep running via
`npm run dev` locally since this is a personal authoring tool.
