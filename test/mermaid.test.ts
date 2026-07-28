import { describe, expect, test } from "bun:test"
import type { Theme } from "@earendil-works/pi-coding-agent"
import { renderMermaid } from "../extensions/lovely-markdown/mermaid.js"

describe("Mermaid rendering", () => {
	test("replaces Mermaid code blocks with Unicode diagrams", () => {
		const markdown = "Before\n\n```mermaid\nflowchart LR\n  A[Start] --> B[Done]\n```\n\nAfter"
		const rendered = renderMermaid(markdown, { maxWidth: 100 })

		expect(rendered).toContain("Before")
		expect(rendered).toContain("┌───────┐")
		expect(rendered).toContain("│ Start ├───▶│ Done │")
		expect(rendered).toContain("`┌───────┐")
		expect(rendered).not.toContain("```text")
		expect(rendered).not.toContain("```mermaid")
		expect(rendered).toContain("After")
	})

	test("renders Mermaid code blocks before their closing fence arrives", () => {
		const markdown = "Before\n\n```mermaid\nflowchart LR\n  A[Start] --> B[Done]"
		const rendered = renderMermaid(markdown, { maxWidth: 100 })

		expect(rendered).toContain("│ Start ├───▶│ Done │")
		expect(rendered).not.toContain("```mermaid")
	})

	test("leaves other and blank code blocks unchanged", () => {
		const markdown = "```ts\nconst diagram = true\n```\n\n```mermaid\n\n```"
		expect(renderMermaid(markdown, { maxWidth: 100 })).toBe(markdown)
	})

	test("leaves unsupported diagrams as code blocks", () => {
		const markdown = '```mermaid\npie\n  title Pets\n  "Dogs" : 4\n```'
		expect(renderMermaid(markdown, { maxWidth: 100 })).toBe(markdown)
	})

	test("leaves diagrams wider than the available space as code blocks", () => {
		const markdown = "```mermaid\nflowchart LR\n  A[Start] --> B[Done]\n```"
		expect(renderMermaid(markdown, { maxWidth: 10 })).toBe(markdown)
	})

	test("maps semantic spans through the Pi theme", () => {
		const theme = {
			fg: (color: string, text: string) => `<${color}>${text}</${color}>`,
			bold: (text: string) => `<bold>${text}</bold>`,
			italic: (text: string) => `<italic>${text}</italic>`
		} as Theme
		const rendered = renderMermaid("```mermaid\nflowchart LR\n  A --> B\n```", { maxWidth: 100, theme })

		expect(rendered).toContain("<borderMuted>")
		expect(rendered).toContain("<accent>")
	})
})
