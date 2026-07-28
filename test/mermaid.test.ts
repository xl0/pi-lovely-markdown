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

	test("leaves other and blank code blocks unchanged", () => {
		const markdown = "```ts\nconst diagram = true\n```\n\n```mermaid\n\n```"
		expect(renderMermaid(markdown, { maxWidth: 100 })).toBe(markdown)
	})

	test("uses the library fallback for unsupported diagrams", () => {
		const rendered = renderMermaid('```mermaid\npie\n  title Pets\n  "Dogs" : 4\n```', { maxWidth: 100 })

		expect(rendered).toContain("mermaid: pie")
		expect(rendered).toContain("title Pets")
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
