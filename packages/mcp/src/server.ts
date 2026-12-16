import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerCalculateWorkload } from "./tools/calculateWorkload.js";
import { registerCompareModels } from "./tools/compareModels.js";

export const MCP_SERVER_NAME = "aitariff-mcp" as const;
export const MCP_SERVER_VERSION = "0.0.0" as const;

export function createServer(): McpServer {
  const server = new McpServer({
    name: MCP_SERVER_NAME,
    version: MCP_SERVER_VERSION,
  });

  registerCompareModels(server);
  registerCalculateWorkload(server);

  return server;
}
