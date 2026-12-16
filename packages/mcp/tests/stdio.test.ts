import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BIN_PATH = join(PKG_ROOT, "dist", "index.js");

describe("AITariff MCP Stdio Process", () => {
  it("responds to JSON-RPC initialize handshake over stdio", async () => {
    const child = spawn(process.execPath, [BIN_PATH], {
      stdio: ["pipe", "pipe", "inherit"],
    });

    const initRequest = {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: {
          name: "aitariff-test-client",
          version: "1.0.0",
        },
      },
    };

    let responseData = "";

    child.stdout.on("data", (chunk: Buffer) => {
      responseData += chunk.toString("utf8");
    });

    child.stdin.write(`${JSON.stringify(initRequest)}\n`);

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        child.kill();
        reject(new Error("Timeout waiting for MCP initialize handshake"));
      }, 5000);

      const check = setInterval(() => {
        if (responseData.includes('"result"')) {
          clearTimeout(timeout);
          clearInterval(check);
          child.kill();
          resolve();
        }
      }, 50);
    });

    expect(responseData).toContain('"jsonrpc":"2.0"');
    expect(responseData).toContain('"serverInfo"');
    expect(responseData).toContain("aitariff-mcp");
  });
});
