import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

export const EchoParamsSchema = z
	.object({
		text: z.string().min(1).describe("Text to echo back"),
		uppercase: z
			.boolean()
			.optional()
			.describe("If true, return the text in uppercase"),
	})
	.describe("Parameters for echo tool");

export type EchoParams = z.infer<typeof EchoParamsSchema>;

export const echoTool: Tool = {
	name: "echo",
	description: "Echo back input text",
	inputSchema: z.toJSONSchema(EchoParamsSchema) as Tool["inputSchema"],
};

export async function handleEcho(args: unknown) {
	const parsed = EchoParamsSchema.safeParse(args ?? {});
	if (!parsed.success) {
		throw new McpError(
			ErrorCode.InvalidParams,
			`Invalid arguments for echo: ${parsed.error.message}`,
		);
	}

	const { text, uppercase } = parsed.data;
	const value = uppercase ? text.toUpperCase() : text;
	return {
		content: [
			{
				type: "text" as const,
				text: value,
			},
		],
	};
}
