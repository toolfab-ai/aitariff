import { z } from "zod";

const nonNegativeRate = z.number().nonnegative();

export const ModelPriceSchema = z.object({
  id: z.string().min(1),
  canonicalName: z.string().min(1),
  provider: z.string().min(1),
  inputPricePerMToken: nonNegativeRate,
  outputPricePerMToken: nonNegativeRate,
  cacheReadPricePerMToken: nonNegativeRate,
  cacheWritePricePerMToken: nonNegativeRate.optional(),
  contextLength: z.number().int().nonnegative(),
  modalities: z.array(z.string()),
  supportsFunctionCalling: z.boolean(),
  mode: z.string().min(1),
});

export const CatalogSchema = z.object({
  schemaVersion: z.number().int().positive(),
  generatedAt: z.iso.datetime(),
  commitHash: z.string().min(1).optional(),
  models: z.array(ModelPriceSchema),
});

export const WorkloadInputSchema = z.object({
  requestsPerMonth: z.number().nonnegative(),
  inputTokens: z.number().nonnegative(),
  outputTokens: z.number().nonnegative(),
  cacheHitRate: z.number().min(0).max(0.95),
  batchOffloadRate: z.number().min(0).max(1).optional(),
  reasoningMultiplier: z.number().nonnegative().optional(),
});
