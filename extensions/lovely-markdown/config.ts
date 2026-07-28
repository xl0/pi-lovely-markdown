import { type ConfigFromSchema, defineScopedConfig, field } from "@xl0/pi-lovely-config"

const markdownConfigSchema = {
	unicodeMathEnabled: field.boolean(true, {
		label: "Unicode math",
		description: "Render supported TeX notation as readable Unicode."
	}),
	mermaidEnabled: field.boolean(false, {
		label: "Mermaid diagrams",
		description: "Render Mermaid code blocks as terminal diagrams. Renderer not implemented yet."
	})
} as const

export type MarkdownConfig = ConfigFromSchema<typeof markdownConfigSchema>

export const markdownConfigSpec = defineScopedConfig({
	fileName: "xl0-pi-lovely-markdown.json",
	schema: markdownConfigSchema
})
