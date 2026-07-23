import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
	CallToolRequestSchema,
	ErrorCode,
	ListToolsRequestSchema,
	McpError,
} from "@modelcontextprotocol/sdk/types.js";
import { echoTool, handleEcho } from "./tools/echo.js";

export default function createServer(_opts: { config?: unknown } = {}) {
	const server = new Server(
		{ name: "ts-mcp-template", version: "0.2.0" },
		{ capabilities: { tools: {} } },
	);

	server.setRequestHandler(ListToolsRequestSchema, async () => ({
		tools: [echoTool],
	}));

	server.setRequestHandler(CallToolRequestSchema, async (request) => {
		switch (request.params.name) {
			case echoTool.name:
				return await handleEcho(request.params.arguments ?? {});
			default:
				throw new McpError(
					ErrorCode.MethodNotFound,
					`Unknown tool: ${request.params.name}`,
				);
		}
	});

	return server;
}
