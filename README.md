# @xl0/pi-lovely-markdown

Display-only Markdown enhancements for [Pi](https://github.com/earendil-works/pi):

- Best-effort TeX-to-Unicode rendering for `\(...\)`, `\[...\]`, `$...$`, and `$$...$$`
- Terminal Mermaid diagrams (placeholder; renderer will live in a separate package)

Unicode math leaves code, raw HTML, and link destinations unchanged. Unsupported TeX remains visible. Assistant thinking blocks are not transformed.

Requires a Pi build with `registerMarkdownTransformer` support.

## Configuration

Run `/lovely-markdown` to edit user and workspace settings:

| Setting | Default | Description |
| --- | --- | --- |
| `unicodeMathEnabled` | `true` | Render supported TeX notation as Unicode |
| `mermaidEnabled` | `false` | Enable Mermaid rendering; currently an identity stub |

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
