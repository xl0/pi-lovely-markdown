import type { ExtensionAPI, ExtensionContext, MarkdownTransformContext, Theme } from "@earendil-works/pi-coding-agent"
import { ScopedConfigEditor } from "@xl0/pi-lovely-config"
import { type MarkdownConfig, markdownConfigSpec } from "./config.js"
import { renderUnicodeMath } from "./math.js"
import { renderMermaid } from "./mermaid.js"

type WidthAwareMarkdownTransformContext = MarkdownTransformContext & { availableWidth: number }

export default function lovelyMarkdownExtension(pi: ExtensionAPI) {
	let configValue: MarkdownConfig = markdownConfigSpec.defaults
	let getTheme: (() => Theme) | undefined

	pi.registerMarkdownTransformer((markdown, context) => {
		const { messageType, isStreaming, availableWidth } = context as WidthAwareMarkdownTransformContext
		if (messageType === "assistant-thinking") return markdown

		let rendered = markdown
		if (configValue.unicodeMathEnabled) rendered = renderUnicodeMath(rendered)
		if (configValue.mermaidEnabled && (!isStreaming || configValue.mermaidLiveRender)) {
			const theme = configValue.mermaidTheme === "pi" ? getTheme?.() : undefined
			rendered = renderMermaid(rendered, theme ? { maxWidth: availableWidth, theme } : { maxWidth: availableWidth })
		}
		return rendered
	})

	const loadConfig = (ctx: ExtensionContext) => {
		const config = markdownConfigSpec.load(ctx.cwd)
		configValue = config.value
		if (config.warnings.length > 0) {
			ctx.ui.notify(config.warnings.map(warning => `${warning.path}: ${warning.message}`).join("\n"), "warning")
		}
	}

	pi.on("session_start", async (_event, ctx) => {
		try {
			getTheme = () => ctx.ui.theme
			loadConfig(ctx)
		} catch (error) {
			configValue = markdownConfigSpec.defaults
			ctx.ui.notify(`Lovely Markdown config error: ${error instanceof Error ? error.message : String(error)}`, "error")
		}
	})

	pi.registerCommand("lovely-markdown", {
		description: "Configure Lovely Markdown rendering",
		async handler(_args, ctx) {
			if (ctx.mode !== "tui") return

			try {
				loadConfig(ctx)
			} catch (error) {
				ctx.ui.notify(`Lovely Markdown config error: ${error instanceof Error ? error.message : String(error)}`, "error")
				return
			}

			await ctx.ui.custom<void>(
				(tui, theme, _keybindings, done) =>
					new ScopedConfigEditor({
						tui,
						theme,
						config: markdownConfigSpec,
						onChange(config) {
							configValue = config.value
							tui.invalidate()
							tui.requestRender()
						},
						done
					})
			)
		}
	})
}
