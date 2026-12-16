import type { WorkloadInput } from "@llm-comparator/core";

export interface WorkloadPreset {
  id: string;
  name: string;
  description: string;
  workload: WorkloadInput;
}

export const WORKLOAD_PRESETS: WorkloadPreset[] = [
  {
    id: "chatbot",
    name: "Chatbot",
    description: "10k req · 1,500 in · 400 out · 20% cache",
    workload: {
      requestsPerMonth: 10_000,
      inputTokens: 1500,
      outputTokens: 400,
      cacheHitRate: 0.2,
    },
  },
  {
    id: "rag",
    name: "RAG / Agent",
    description: "50k req · 6,000 in · 800 out · 75% cache",
    workload: {
      requestsPerMonth: 50_000,
      inputTokens: 6000,
      outputTokens: 800,
      cacheHitRate: 0.75,
    },
  },
  {
    id: "codegen",
    name: "Code Generation",
    description: "20k req · 12,000 in · 1,200 out · 85% cache",
    workload: {
      requestsPerMonth: 20_000,
      inputTokens: 12000,
      outputTokens: 1200,
      cacheHitRate: 0.85,
    },
  },
  {
    id: "doc-extract",
    name: "Doc Extraction",
    description: "5k req · 30,000 in · 500 out · 40% cache",
    workload: {
      requestsPerMonth: 5_000,
      inputTokens: 30000,
      outputTokens: 500,
      cacheHitRate: 0.4,
    },
  },
];
