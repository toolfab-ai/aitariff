import { type Catalog, computeMonthlyBill, fetchCatalog } from "@llm-comparator/core";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export interface RegisterCalculateWorkloadOptions {
  loadCatalog?: () => Promise<Catalog>;
}

export function registerCalculateWorkload(
  server: McpServer,
  options: RegisterCalculateWorkloadOptions = {},
): void {
  const load = options.loadCatalog ?? (() => fetchCatalog());

  server.tool(
    "calculate_workload",
    "Calculates monthly bills across all hosts offering a model given token mix and prompt cache hit rate",
    {
      canonicalName: z
        .string()
        .min(1)
        .describe("Canonical model name, e.g. llama-3.3-70b-instruct"),
      requestsPerMonth: z
        .number()
        .min(1)
        .default(10000)
        .describe("Monthly requests volume (default 10,000)"),
      inputTokens: z
        .number()
        .min(0)
        .default(1500)
        .describe("Average uncached input tokens per request (default 1,500)"),
      outputTokens: z
        .number()
        .min(0)
        .default(400)
        .describe("Average output tokens per request (default 400)"),
      cacheHitRate: z
        .number()
        .min(0)
        .max(0.95)
        .default(0.2)
        .describe("Prompt cache hit rate from 0 to 0.95 (default 0.20)"),
    },
    async ({ canonicalName, requestsPerMonth, inputTokens, outputTokens, cacheHitRate }) => {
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

      const workload = {
        requestsPerMonth,
        inputTokens,
        outputTokens,
        cacheHitRate,
      };

      const ranked = matching
        .map((price) => ({
          price,
          bill: computeMonthlyBill(price, workload),
        }))
        .sort((a, b) => a.bill.totalMonthlyCost - b.bill.totalMonthlyCost);

      const lines = [
        `Workload: ${requestsPerMonth.toLocaleString()} reqs/mo · ${inputTokens} in · ${outputTokens} out · ${(cacheHitRate * 100).toFixed(0)}% cache hit`,
        `Cheapest Host: ${ranked[0]?.price.provider} ($${ranked[0]?.bill.totalMonthlyCost.toFixed(2)}/mo)`,
        "",
        ...ranked.map(
          ({ price, bill }) =>
            `- ${price.provider}: $${bill.totalMonthlyCost.toFixed(2)}/mo (uncached: $${bill.breakdown.uncachedInputCost.toFixed(2)}, cache read: $${bill.breakdown.cachedInputCost.toFixed(2)}, out: $${bill.breakdown.outputCost.toFixed(2)})`,
        ),
      ];

      return {
        content: [{ type: "text", text: lines.join("\n") }],
      };
    },
  );
}
