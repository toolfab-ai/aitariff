import {
  blendedPrice,
  computeMonthlyBill,
  type ModelPrice,
  type WorkloadInput,
} from "@aitariff/core";

const PRICE_DECIMALS = 4;
const COST_DECIMALS = 2;

function formatPrice(value: number): string {
  return value.toFixed(PRICE_DECIMALS);
}

function formatCost(value: number): string {
  return value.toFixed(COST_DECIMALS);
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function escapeCsvField(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function buildRows(
  models: ModelPrice[],
  workload: WorkloadInput | undefined,
): { headers: string[]; rows: string[][] } {
  const headers = [
    "Model",
    "Provider",
    "Context",
    "Input ($/1M)",
    "Output ($/1M)",
    "Blended ($/1M)",
  ];
  if (workload) {
    headers.push("Monthly Cost ($)");
  }

  const rows = models.map((model) => {
    const row = [
      model.canonicalName,
      model.provider,
      String(model.contextLength),
      formatPrice(model.inputPricePerMToken),
      formatPrice(model.outputPricePerMToken),
      formatPrice(blendedPrice(model)),
    ];
    if (workload) {
      row.push(formatCost(computeMonthlyBill(model, workload).totalMonthlyCost));
    }
    return row;
  });

  return { headers, rows };
}

/** Renders the models as a GitHub-flavored Markdown table, with a monthly cost column when a workload is given. */
export function exportToMarkdown(models: ModelPrice[], workload?: WorkloadInput): string {
  const { headers, rows } = buildRows(models, workload);
  const lines = [
    `| ${headers.map(escapeMarkdownCell).join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(escapeMarkdownCell).join(" | ")} |`),
  ];
  return `${lines.join("\n")}\n`;
}

/** Renders the models as RFC 4180 CSV, with a monthly cost column when a workload is given. */
export function exportToCsv(models: ModelPrice[], workload?: WorkloadInput): string {
  const { headers, rows } = buildRows(models, workload);
  const lines = [headers, ...rows].map((row) => row.map(escapeCsvField).join(","));
  return `${lines.join("\r\n")}\r\n`;
}

/** Triggers a browser download of CSV content under the given filename. */
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
