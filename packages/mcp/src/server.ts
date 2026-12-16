import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export const MCP_SERVER_NAME = "aitariff-mcp" as const;
export const MCP_SERVER_VERSION = "0.0.0" as const;

export function createServer(): McpServer {
  return new McpServer({ name: MCP_SERVER_NAME, version: MCP_SERVER_VERSION });
}
