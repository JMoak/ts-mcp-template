import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { describe, expect, it } from "vitest";
import { echoTool, handleEcho } from "./echo.js";

describe("echo tool", () => {
	it("exposes a stable tool definition", () => {
		expect(echoTool.name).toBe("echo");
		expect(echoTool.description).toBe("Echo back input text");
		expect(echoTool.inputSchema).toBeDefined();
	});

	it("echoes text without uppercase", async () => {
		const response = await handleEcho({ text: "Hello, World!" });

		expect(response.content).toHaveLength(1);
		expect(response.content[0]?.type).toBe("text");
		expect(response.content[0]?.text).toBe("Hello, World!");
	});

	it("uppercases when requested", async () => {
		const response = await handleEcho({
			text: "Hello, World!",
			uppercase: true,
		});

		expect(response.content[0]?.text).toBe("HELLO, WORLD!");
	});

	it("keeps case when uppercase is false", async () => {
		const response = await handleEcho({
			text: "Hello, World!",
			uppercase: false,
		});

		expect(response.content[0]?.text).toBe("Hello, World!");
	});

	it("rejects missing text", async () => {
		await expect(handleEcho({})).rejects.toSatisfy((error: unknown) => {
			expect(error).toBeInstanceOf(McpError);
			expect((error as McpError).code).toBe(ErrorCode.InvalidParams);
			return true;
		});
	});

	it("rejects empty text", async () => {
		await expect(handleEcho({ text: "" })).rejects.toBeInstanceOf(McpError);
	});
});
