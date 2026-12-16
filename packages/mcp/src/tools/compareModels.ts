import { arbitrageSpread, type Catalog, fetchCatalog } from "@llm-comparator/core";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export interface RegisterCompareModelsOptions {
  loadCatalog?: () => Promise<Catalog>;
}

export function registerCompareModels(
  server: McpServer,
  options: RegisterCompareModelsOptions = {},
): void {
  const load = options.loadCatalog ?? (() => fetchCatalog());

  server.tool(
    "compare_models",
    "Compares multi-provider pricing for a canonical LLM model, ranking hosts by rate and computing arbitrage spread",
    {
      canonicalName: z
        .string()
        .min(1)
        .describe("Canonical model name, e.g. llama-3.3-70b-instruct or claude-3-5-sonnet"),
    },
    async ({ canonicalName }) => {
      const catalog = await load();
      const target = canonicalName.toLowerCase();

      const matching = catalog.models.filter(
        (m) => m.canonicalName.toLowerCase() === target || m.id.toLowerCase().includes(target),
      );

      if (matching.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: `No matching models found for canonical name '${canonicalName}'.`,
            },
          ],
        };
      }

      const spread = arbitrageSpread(matching);
      const ranked = matching.slice().sort((a, b) => a.inputPricePerMToken - b.inputPricePerMToken);

      const lines = [
        `Canonical Model: ${canonicalName}`,
        `Hosts (${spread.hostCount}): cheapest is ${spread.cheapestProvider} (spread: ${spread.spreadPercentage.toFixed(0)}%)`,
        "",
        ...ranked.map(
          (m) =>
            `- ${m.provider}: $${m.inputPricePerMToken.toFixed(2)} in / $${m.outputPricePerMToken.toFixed(2)} out (cache read: $${m.cacheReadPricePerMToken.toFixed(2)}) [ctx: ${(m.contextLength / 1000).toFixed(0)}k]`,
        ),
      ];

      return {
        content: [{ type: "text", text: lines.join("\n") }],
      };
    },
  );
}
