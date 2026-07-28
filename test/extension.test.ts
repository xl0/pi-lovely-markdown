import { describe, expect, test } from "bun:test"
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent"
import lovelyMarkdownExtension from "../extensions/lovely-markdown/index.js"

type TransformContext = {
	messageType: "user" | "assistant" | "assistant-thinking"
	isStreaming: boolean
	availableWidth: number
}

type Transformer = (markdown: string, context: TransformContext) => string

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
})
