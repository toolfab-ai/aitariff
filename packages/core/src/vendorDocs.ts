export const FALLBACK_VENDOR_DOCS_URL = "https://github.com/BerriAI/litellm";

const VENDOR_DOCS_BY_PROVIDER: Readonly<Record<string, string>> = {
  openai: "https://openai.com/pricing",
  anthropic: "https://www.anthropic.com/pricing",
  deepinfra: "https://deepinfra.com/models",
  together_ai: "https://www.together.ai/pricing",
  together: "https://www.together.ai/pricing",
  groq: "https://groq.com/pricing",
  openrouter: "https://openrouter.ai/models",
};

/** Returns the vendor pricing or documentation URL for a provider, falling back to the catalog source. */
export function getVendorDocsUrl(provider: string): string {
  return VENDOR_DOCS_BY_PROVIDER[provider.trim().toLowerCase()] ?? FALLBACK_VENDOR_DOCS_URL;
}
