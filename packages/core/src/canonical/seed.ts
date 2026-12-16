import { CanonicalRegistry, type CanonicalRule } from "./registry.js";

export const SEED_CANONICAL_RULES: CanonicalRule[] = [
  {
    canonical: "gpt-oss-safeguard-120b",
    matches: {
      regex: "gpt-oss[-:.]?safeguard[-:.]?120b",
    },
  },
  {
    canonical: "gpt-oss-safeguard-20b",
    matches: {
      regex: "gpt-oss[-:.]?safeguard[-:.]?20b",
    },
  },
  {
    canonical: "gpt-oss-120b",
    matches: {
      regex: "gpt-oss[-:.]?120b",
    },
  },
  {
    canonical: "gpt-oss-20b",
    matches: {
      regex: "gpt-oss[-:.]?20b",
    },
  },
  {
    canonical: "llama-3.3-70b-instruct",
    matches: {
      substrings: ["llama-3.3-70b", "llama-v3p3-70b", "meta-llama-3.3-70b"],
    },
  },
  {
    canonical: "llama-3.1-8b-instruct",
    matches: {
      substrings: ["llama-3.1-8b", "llama-v3p1-8b"],
    },
  },
  {
    canonical: "deepseek-v4-flash",
    matches: {
      substrings: ["deepseek-v4-flash", "deepseek-flash"],
    },
  },
  {
    canonical: "deepseek-v4-pro",
    matches: {
      substrings: ["deepseek-v4-pro", "deepseek-pro"],
    },
  },
  {
    canonical: "deepseek-v4.1-flash",
    matches: {
      substrings: ["deepseek-v4.1-flash", "deepseek-v4-1-flash"],
    },
  },
  {
    canonical: "deepseek-v3",
    matches: {
      substrings: ["deepseek-chat", "deepseek-v3"],
    },
  },
  {
    canonical: "deepseek-r1",
    matches: {
      substrings: ["deepseek-reasoner", "deepseek-r1"],
    },
  },
  {
    canonical: "claude-3-5-sonnet",
    matches: {
      substrings: ["claude-3-5-sonnet", "claude-3.5-sonnet"],
    },
  },
  {
    canonical: "claude-3-5-haiku",
    matches: {
      substrings: ["claude-3-5-haiku", "claude-3.5-haiku"],
    },
  },
  {
    canonical: "gpt-4o",
    matches: {
      regex: "(?:^|/)gpt-4o(?:-\\d{4}-\\d{2}-\\d{2})?$",
    },
  },
  {
    canonical: "gpt-4o-mini",
    matches: {
      regex: "(?:^|/)gpt-4o-mini(?:-\\d{4}-\\d{2}-\\d{2})?$",
    },
  },
  {
    canonical: "qwen-2.5-72b-instruct",
    matches: {
      substrings: ["qwen-2.5-72b", "qwen2.5-72b"],
    },
  },
  {
    canonical: "mistral-large",
    matches: {
      substrings: ["mistral-large"],
    },
  },
];

export const SEED_CANONICAL_REGISTRY = new CanonicalRegistry(SEED_CANONICAL_RULES);
