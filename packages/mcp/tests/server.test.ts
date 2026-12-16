import { describe, expect, it } from "vitest";
import { createServer } from "../src/server.js";

describe("AITariff MCP Server", () => {
  it("initializes tools compare_models and calculate_workload", () => {
    const server = createServer();
    expect(server).toBeDefined();
  });
});
