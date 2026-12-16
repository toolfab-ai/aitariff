import { describe, expect, it } from "vitest";
import { createServer, MCP_SERVER_NAME } from "../src/server.js";

describe("mcp server", () => {
  it("instantiates an McpServer with the package identity", () => {
    const server = createServer();
    expect(server).toBeDefined();
    expect(MCP_SERVER_NAME).toBe("aitariff-mcp");
  });
});
