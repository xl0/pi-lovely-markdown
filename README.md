# @xl0/pi-lovely-markdown

Display-only Markdown enhancements for [Pi](https://github.com/earendil-works/pi):

> [!WARNING]
> Requires a Pi build with `registerMarkdownTransformer` support. This API has not been merged yet.

- Best-effort TeX-to-Unicode rendering for `\(...\)`, `\[...\]`, `$...$`, and `$$...$$`
- Unicode terminal diagrams for fenced `mermaid` code blocks

Unicode math leaves code, raw HTML, and link destinations unchanged. Unsupported TeX remains visible. Assistant thinking blocks are not transformed.

> The unicode renderer is very much best-effort. We can't render really hairy formulas with just unicode, and I'm certain we can do better with simple ones.  
> But if you spot a reasonably simple formula not rendered as expected, submit and issue/PR.


Mermaid rendering is powered by [`grok-mermaid`](https://github.com/xl0/grok-mermaid). Unsupported diagrams and diagrams wider than the available space remain as Mermaid code blocks.

## Configuration

Run `/lovely-markdown` to edit user and workspace settings:

| Setting | Default | Description |
| --- | --- | --- |
| `unicodeMathEnabled` | `true` | Render supported TeX notation as Unicode |
| `mermaidEnabled` | `true` | Render Mermaid code blocks as Unicode terminal diagrams |
| `mermaidLiveRender` | `false` | Render valid Mermaid diagrams before their closing fence arrives |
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
