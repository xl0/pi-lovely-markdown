# @xl0/pi-lovely-markdown

Display-only Markdown enhancements for [Pi](https://github.com/earendil-works/pi):

- Best-effort TeX-to-Unicode rendering for `\(...\)`, `\[...\]`, `$...$`, and `$$...$$`
- Unicode terminal diagrams for fenced `mermaid` code blocks

Unicode math leaves code, raw HTML, and link destinations unchanged. Unsupported TeX remains visible. Assistant thinking blocks are not transformed.

Mermaid rendering is powered by [`grok-mermaid`](https://github.com/xl0/grok-mermaid). Unsupported diagram types fall back to framed source.

Requires a Pi build with `registerMarkdownTransformer` support.

## Configuration

Run `/lovely-markdown` to edit user and workspace settings:

| Setting | Default | Description |
| --- | --- | --- |
| `unicodeMathEnabled` | `true` | Render supported TeX notation as Unicode |
| `mermaidEnabled` | `true` | Render Mermaid code blocks as Unicode terminal diagrams |
| `mermaidTheme` | `"pi"` | Use semantic Pi colors, or `"plain"` for monochrome code styling |

Config files:

- User: `~/.pi/agent/xl0-pi-lovely-markdown.json`
- Workspace: `<cwd>/.pi/xl0-pi-lovely-markdown.json`

Workspace values override user values.

## Development

```bash
bun install
bun run check
```

Load the local package in Pi:

```bash
pi -e .
```
