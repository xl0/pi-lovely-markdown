import type { Theme } from "@earendil-works/pi-coding-agent"
import { Marked, type Token } from "@earendil-works/pi-tui"
import { type MermaidArt, render, type Span } from "grok-mermaid"

const markdownParser = new Marked()

function isMermaid(token: Token): token is Token & { type: "code"; text: string; lang?: string } {
	return token.type === "code" && token.lang?.trim().split(/\s+/, 1)[0]?.toLowerCase() === "mermaid"
}

function codeSpan(line: string): string {
	const content = line || "\u00a0"
	const longestBacktickRun = Math.max(0, ...Array.from(content.matchAll(/`+/g), match => match[0].length))
	const fence = "`".repeat(longestBacktickRun + 1)
	const padding = content.startsWith("`") || content.endsWith("`") ? " " : ""
	return `${fence}${padding}${content}${padding}${fence}`
}

function diagramMarkdown(lines: string[]): string {
	const rows = [...lines]
	while (rows[0] === "") rows.shift()
	while (rows.at(-1) === "") rows.pop()
	return rows.map(codeSpan).join("  \n")
}

function terminalWidth(): number {
	const columns = process.stdout.columns
	return columns && columns > 4 ? columns - 4 : 100
}

function styleSpan(span: Span, theme: Theme): string {
	switch (span.cls) {
		case "border":
			return theme.fg("borderMuted", span.text)
		case "text":
			return theme.fg("text", span.text)
		case "edge":
			return theme.fg("accent", span.text)
		case "edgeLabel":
			return theme.fg("muted", span.text)
		case "title":
			return theme.fg("accent", theme.bold(span.text))
		case "hint":
			return theme.fg("dim", theme.italic(span.text))
		case "none":
			return span.text
	}
}

function themedLines(art: MermaidArt, theme: Theme): string[] {
	return art.styled.map(row => row.map(span => styleSpan(span, theme)).join(""))
}

export type MermaidRenderOptions = {
	maxWidth?: number
	theme?: Theme
}

/** Replace top-level Mermaid code blocks with Unicode terminal diagrams. */
export function renderMermaid(markdown: string, options: MermaidRenderOptions = {}): string {
	return markdownParser
		.lexer(markdown)
		.map(token => {
			if (!isMermaid(token)) return token.raw
			const art = render(token.text, { maxWidth: options.maxWidth ?? terminalWidth() })
			if (!art) return token.raw
			const lines = options.theme ? themedLines(art, options.theme) : art.plain
			return diagramMarkdown(lines) + (token.raw.endsWith("\n") ? "\n" : "")
		})
		.join("")
}
