import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const PKG_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BIN_PATH = join(PKG_ROOT, "dist", "index.js");
const HANDSHAKE_TIMEOUT_MS = 10000;

describe("AITariff MCP Stdio Process", () => {
  it(
    "responds to JSON-RPC initialize handshake over stdio",
    async () => {
      if (!existsSync(BIN_PATH)) {
        throw new Error(
          `MCP bundle not found at ${BIN_PATH}. Run "pnpm --filter @toolfab-ai/aitariff-mcp build" before the tests.`,
        );
      }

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

      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const finish = (error?: Error): void => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          clearInterval(check);
          child.kill();
          if (error) reject(error);
          else resolve();
        };

        const timeout = setTimeout(() => {
          finish(new Error("Timeout waiting for MCP initialize handshake"));
        }, HANDSHAKE_TIMEOUT_MS);

        const check = setInterval(() => {
          if (responseData.includes('"result"')) {
            finish();
          }
        }, 50);

        child.on("error", (error: Error) => {
          finish(new Error(`Failed to spawn MCP process: ${error.message}`));
        });

        child.on("exit", (code: number | null, signal: NodeJS.Signals | null) => {
          if (responseData.includes('"result"')) return;
          finish(
            new Error(
              `MCP process exited before initialize handshake (code=${code ?? "null"}, signal=${signal ?? "null"})`,
            ),
          );
        });

        child.stdin.write(`${JSON.stringify(initRequest)}\n`);
      });

      expect(responseData).toContain('"jsonrpc":"2.0"');
      expect(responseData).toContain('"serverInfo"');
      expect(responseData).toContain("aitariff-mcp");
    },
    HANDSHAKE_TIMEOUT_MS + 5000,
  );
});
