import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent"
import lovelyMarkdownExtension from "../extensions/lovely-markdown/index.js"

type TransformContext = {
	messageType: "user" | "assistant" | "assistant-thinking"
	isStreaming: boolean
	availableWidth: number
}

type Transformer = (markdown: string, context: TransformContext) => string
type SessionStartHandler = (event: unknown, ctx: ExtensionContext) => Promise<void>

describe("Lovely Markdown extension", () => {
	test("registers its transformer and config command", () => {
		let transformer: Transformer | undefined
		const commands: string[] = []
		const pi = {
			registerMarkdownTransformer(value: Transformer) {
				transformer = value
			},
			on() {},
			registerCommand(name: string) {
				commands.push(name)
			}
		} as unknown as ExtensionAPI

		lovelyMarkdownExtension(pi)
		if (!transformer) throw new Error("Transformer was not registered")

		expect(transformer("Formula: $x^2$", { messageType: "assistant", isStreaming: false, availableWidth: 100 })).toBe("Formula: x²")
		expect(
			transformer("Thinking: $x^2$", {
				messageType: "assistant-thinking",
				isStreaming: true,
				availableWidth: 100
			})
		).toBe("Thinking: $x^2$")
		const diagram = "```mermaid\nflowchart LR\n  A --> B\n```"
		expect(transformer(diagram, { messageType: "assistant", isStreaming: true, availableWidth: 100 })).toBe(diagram)
		expect(transformer(diagram, { messageType: "assistant", isStreaming: false, availableWidth: 100 })).toContain("───▶")
		expect(transformer(diagram, { messageType: "assistant", isStreaming: false, availableWidth: 10 })).toBe(diagram)
		expect(commands).toEqual(["lovely-markdown"])
	})

	test("live-renders an unfinished Mermaid block when enabled", async () => {
		const cwd = mkdtempSync(join(tmpdir(), "lovely-markdown-"))
		try {
			mkdirSync(join(cwd, ".pi"))
			writeFileSync(join(cwd, ".pi", "xl0-pi-lovely-markdown.json"), JSON.stringify({ mermaidLiveRender: true, mermaidTheme: "plain" }))

			let transformer: Transformer | undefined
			let sessionStart: SessionStartHandler | undefined
			const pi = {
				registerMarkdownTransformer(value: Transformer) {
					transformer = value
				},
				on(event: string, handler: SessionStartHandler) {
					if (event === "session_start") sessionStart = handler
				},
				registerCommand() {}
			} as unknown as ExtensionAPI

			lovelyMarkdownExtension(pi)
			if (!transformer || !sessionStart) throw new Error("Extension hooks were not registered")
			await sessionStart({}, {
				cwd,
				ui: {
					theme: {},
					notify() {}
				}
			} as unknown as ExtensionContext)

			const partialDiagram = "```mermaid\nflowchart LR\n  A --> B"
			expect(transformer(partialDiagram, { messageType: "assistant", isStreaming: true, availableWidth: 100 })).toContain("───▶")
			const incompleteDiagram = "```mermaid\nflowchart LR"
			expect(transformer(incompleteDiagram, { messageType: "assistant", isStreaming: true, availableWidth: 100 })).toBe(incompleteDiagram)
		} finally {
			rmSync(cwd, { recursive: true, force: true })
		}
	})
})
