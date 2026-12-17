import { type ModelPrice, sortModels } from "@aitariff/core";
import { describe, expect, it } from "vitest";
import { downloadCsv, exportToCsv, exportToMarkdown } from "../src/lib/export.js";

const makeModel = (overrides: Partial<ModelPrice> & Pick<ModelPrice, "id">): ModelPrice => ({
  provider: "test-provider",
  canonicalName: "test-model",
  inputPricePerMToken: 1,
  outputPricePerMToken: 2,
  cacheReadPricePerMToken: 0.1,
  contextLength: 128000,
  modalities: ["text"],
  supportsFunctionCalling: true,
  mode: "chat",
  ...overrides,
});

const workload = {
  requestsPerMonth: 10_000,
  inputTokens: 1500,
  outputTokens: 400,
  cacheHitRate: 0,
};

const models: ModelPrice[] = [
  makeModel({
    id: "llama-a",
    canonicalName: "llama-3.3-70b",
    provider: "groq",
    inputPricePerMToken: 0.59,
    outputPricePerMToken: 0.79,
    contextLength: 131072,
  }),
  makeModel({
    id: "llama-b",
    canonicalName: 'llama, "fast" | edition',
    provider: "together, ai",
    inputPricePerMToken: 0.88,
    outputPricePerMToken: 0.88,
    contextLength: 8192,
  }),
];

describe("exportToMarkdown", () => {
  it("renders a GFM table with one row per model and no cost column without a workload", () => {
    const markdown = exportToMarkdown(models);
    const lines = markdown.trimEnd().split("\n");

    expect(lines[0]).toBe(
      "| Model | Provider | Context | Input ($/1M) | Output ($/1M) | Blended ($/1M) |",
    );
    expect(lines[1]).toBe("| --- | --- | --- | --- | --- | --- |");
    expect(lines[2]).toBe("| llama-3.3-70b | groq | 131072 | 0.5900 | 0.7900 | 0.6400 |");
    expect(lines).toHaveLength(4);
    expect(markdown).not.toContain("Monthly Cost");
  });

  it("appends a monthly cost column when a workload is provided", () => {
    const lines = exportToMarkdown(models, workload).trimEnd().split("\n");

    expect(lines[0]).toMatch(/\| Monthly Cost \(\$\) \|$/);
    expect(lines[1]).toBe("| --- | --- | --- | --- | --- | --- | --- |");
    expect(lines[2]).toBe("| llama-3.3-70b | groq | 131072 | 0.5900 | 0.7900 | 0.6400 | 12.01 |");
  });

  it("escapes pipe characters so cells do not break the table", () => {
    const markdown = exportToMarkdown([
      makeModel({ id: "x", canonicalName: "a|b", provider: "p|q" }),
    ]);

    expect(markdown).toContain("| a\\|b | p\\|q |");
  });

  it("renders only the header and divider rows for an empty result", () => {
    const lines = exportToMarkdown([]).trimEnd().split("\n");

    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^\| Model \|/);
  });
});

describe("exportToCsv", () => {
  it("writes a header row and one CSV record per model", () => {
    const csv = exportToCsv([models[0] as ModelPrice]);

    expect(csv).toBe(
      "Model,Provider,Context,Input ($/1M),Output ($/1M),Blended ($/1M)\r\n" +
        "llama-3.3-70b,groq,131072,0.5900,0.7900,0.6400\r\n",
    );
  });

  it("quotes and escapes fields containing commas, quotes, or line breaks", () => {
    const csv = exportToCsv([models[1] as ModelPrice]);
    const dataLine = csv.split("\r\n")[1];

    expect(dataLine).toBe('"llama, ""fast"" | edition","together, ai",8192,0.8800,0.8800,0.8800');
  });

  it("appends a monthly cost column when a workload is provided", () => {
    const [header, row] = exportToCsv([models[0] as ModelPrice], workload).split("\r\n");

    expect(header).toBe(
      "Model,Provider,Context,Input ($/1M),Output ($/1M),Blended ($/1M),Monthly Cost ($)",
    );
    expect(row).toBe("llama-3.3-70b,groq,131072,0.5900,0.7900,0.6400,12.01");
  });

  it("returns only the header line for an empty result", () => {
    expect(exportToCsv([])).toBe(
      "Model,Provider,Context,Input ($/1M),Output ($/1M),Blended ($/1M)\r\n",
    );
  });
});

describe("downloadCsv", () => {
  it("creates a blob URL, clicks a download link, and revokes the URL", () => {
    const createdUrls: string[] = [];
    const revoked: string[] = [];
    const clicks: { href: string; download: string }[] = [];
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    const originalClick = HTMLAnchorElement.prototype.click;

    URL.createObjectURL = (blob: Blob | MediaSource): string => {
      expect(blob).toBeInstanceOf(Blob);
      const url = `blob:test-${createdUrls.length}`;
      createdUrls.push(url);
      return url;
    };
    URL.revokeObjectURL = (url: string): void => {
      revoked.push(url);
    };
    HTMLAnchorElement.prototype.click = function click(this: HTMLAnchorElement): void {
      clicks.push({ href: this.href, download: this.download });
    };

    try {
      downloadCsv("aitariff-comparison.csv", "a,b\r\n");
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      HTMLAnchorElement.prototype.click = originalClick;
    }

    expect(clicks).toEqual([{ href: "blob:test-0", download: "aitariff-comparison.csv" }]);
    expect(revoked).toEqual(["blob:test-0"]);
  });
});

describe("export and sort consistency", () => {
  it("exports rows in the order the comparison table sorts them", () => {
    const sorted = sortModels(models, "input", "desc");
    const rows = exportToCsv(sorted).split("\r\n").slice(1).filter(Boolean);

    expect(rows[0]?.startsWith('"llama, ""fast""')).toBe(true);
  });
});
