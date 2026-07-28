import { type ConfigFromSchema, defineScopedConfig, field } from "@xl0/pi-lovely-config"

const markdownConfigSchema = {
	unicodeMathEnabled: field.boolean(true, {
		label: "Unicode math",
		description: "Render supported TeX notation as readable Unicode."
	}),
	mermaidEnabled: field.boolean(true, {
		label: "Mermaid diagrams",
		description: "Render Mermaid code blocks as Unicode terminal diagrams."
	}),
	mermaidLiveRender: field.boolean(false, {
		label: "Live Mermaid rendering",
		description: "Render Mermaid diagrams while their code blocks are still streaming.",
		depth: 1,
		visibleWhen: ({ get }) => get("mermaidEnabled") === true
	}),
	mermaidTheme: field.enum(["pi", "plain"], "pi", {
		label: "Mermaid theme",
		description: "Use semantic Pi theme colors or monochrome code styling.",
		depth: 1,
		visibleWhen: ({ get }) => get("mermaidEnabled") === true,
		valueDescriptions: {
			pi: "Color diagram elements using the active Pi theme",
			plain: "Render every diagram element with normal code styling"
		}
	})
} as const

export type MarkdownConfig = ConfigFromSchema<typeof markdownConfigSchema>

export const markdownConfigSpec = defineScopedConfig({
	fileName: "xl0-pi-lovely-markdown.json",
	schema: markdownConfigSchema
})
