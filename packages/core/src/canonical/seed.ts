import { CanonicalRegistry, type CanonicalRule } from "./registry.js";

// Gemini ids vary in separator (gemini-2.5-pro, gemini-2-5-pro, gemini_2.5_pro) and carry
// preview / experimental / snapshot qualifiers (-preview-06-17, -exp-03-25, -001). Those
// qualifiers collapse into the base model; other suffixes (-tts, -image, -computer-use) do not.
const GEMINI_QUALIFIERS = "(?:[-_.](?:preview|exp(?:erimental)?|\\d+(?:[-_.]\\d+)*))*";

// Snapshot tags that collapse into the base model: preview/latest labels and date stamps.
const SNAPSHOT_TAIL =
  "(?:[-_.](?:preview|exp(?:erimental)?|latest|\\d{8}|\\d{4}(?:[-_.]\\d{2}[-_.]\\d{2})?|\\d{2}[-_.]\\d{2}))*";

// Serving variants that collapse into the base model (instruct/chat tunes, Groq/Together tiers).
const MODEL_TAIL = `(?:[-_.](?:instruct|chat|it|hf|versatile))*${SNAPSHOT_TAIL}`;

const SEP = "[-_.]";

function familyRule(canonical: string, pattern: string, tail: string): CanonicalRule {
  return {
    canonical,
    matches: {
      regex: `(?:^|/)${pattern}${tail}$`,
    },
  };
}

function geminiRule(canonical: string, version: string, tier: string): CanonicalRule {
  return {
    canonical,
    matches: {
      regex: `(?:^|/)gemini[-_.]${version}[-_.]${tier}${GEMINI_QUALIFIERS}$`,
    },
  };
}

// version: number part as a regex, e.g. "3[-_.p]3" matches "3.3", "3-3" and Fireworks' "v3p3".
// variant (vision) follows the size: "llama-3.2-11b-vision-instruct".
export function llamaRule(
  canonical: string,
  version: string,
  size: string,
  variant?: string,
): CanonicalRule {
  const suffix = variant ? `${SEP}${variant}` : "";
  return familyRule(
    canonical,
    `(?:meta[-_.]?)?llama[-_.]?v?${version}${SEP}${size}${suffix}`,
    MODEL_TAIL,
  );
}

// variant (coder) sits between the version and the size: "qwen-2.5-coder-32b-instruct".
export function qwenRule(
  canonical: string,
  version: string,
  size: string,
  variant?: string,
): CanonicalRule {
  const infix = variant ? `${variant}${SEP}` : "";
  return familyRule(canonical, `qwen[-_.]?v?${version}${SEP}${infix}${size}`, MODEL_TAIL);
}

// model: name after "gpt-", e.g. "4o", "4o[-_.]mini", "4[-_.]1", "o1[-_.]mini".
export function gptRule(canonical: string, model: string): CanonicalRule {
  return familyRule(canonical, `(?:gpt${SEP})?${model}`, SNAPSHOT_TAIL);
}

// model: name after "mistral-", e.g. "large", "small[-_.]3[-_.]1[-_.]24b".
export function mistralRule(canonical: string, model: string): CanonicalRule {
  return familyRule(canonical, `mistral${SEP}${model}`, MODEL_TAIL);
}

// model: name after "deepseek-", e.g. "v3", "(?:r1|reasoner)".
export function deepseekRule(canonical: string, model: string): CanonicalRule {
  return familyRule(canonical, `deepseek${SEP}${model}`, MODEL_TAIL);
}

export const SEED_CANONICAL_RULES: CanonicalRule[] = [
  geminiRule("gemini-2.5-pro", "2[-_.]5", "pro"),
  geminiRule("gemini-2.5-flash-lite", "2[-_.]5", "flash[-_.]lite"),
  geminiRule("gemini-2.5-flash", "2[-_.]5", "flash"),
  geminiRule("gemini-2.0-flash-lite", "2[-_.]0", "flash[-_.]lite"),
  geminiRule("gemini-2.0-flash", "2[-_.]0", "flash"),
  geminiRule("gemini-1.5-pro", "1[-_.]5", "pro"),
  geminiRule("gemini-1.5-flash", "1[-_.]5", "flash"),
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
  llamaRule("llama-3.3-70b-instruct", "3[-_.p]3", "70b"),
  llamaRule("llama-3.2-90b-vision-instruct", "3[-_.]2", "90b", "vision"),
  llamaRule("llama-3.2-11b-vision-instruct", "3[-_.]2", "11b", "vision"),
  llamaRule("llama-3.2-3b-instruct", "3[-_.]2", "3b"),
  llamaRule("llama-3.2-1b-instruct", "3[-_.]2", "1b"),
  llamaRule("llama-3.1-405b-instruct", "3[-_.]1", "405b"),
  llamaRule("llama-3.1-70b-instruct", "3[-_.]1", "70b"),
  llamaRule("llama-3.1-8b-instruct", "3[-_.]1", "8b"),
  llamaRule("llama-3-70b-instruct", "3", "70b"),
  llamaRule("llama-3-8b-instruct", "3", "8b"),
  qwenRule("qwen-3-235b", "3", "235b"),
  qwenRule("qwen-3-32b", "3", "32b"),
  qwenRule("qwen-3-30b", "3", "30b"),
  qwenRule("qwen-3-14b", "3", "14b"),
  qwenRule("qwen-3-8b", "3", "8b"),
  qwenRule("qwen-2.5-coder-32b-instruct", "2[-_.p]?5", "32b", "coder"),
  qwenRule("qwen-2.5-72b-instruct", "2[-_.p]?5", "72b"),
  qwenRule("qwen-2.5-32b-instruct", "2[-_.p]?5", "32b"),
  qwenRule("qwen-2.5-14b-instruct", "2[-_.p]?5", "14b"),
  qwenRule("qwen-2.5-7b-instruct", "2[-_.p]?5", "7b"),
  qwenRule("qwen-2-72b-instruct", "2", "72b"),
  qwenRule("qwen-2-1.5b-instruct", "2", "1[.]5b"),
  deepseekRule("deepseek-v4-flash", "(?:v4[-_.])?flash"),
  deepseekRule("deepseek-v4-pro", "(?:v4[-_.])?pro"),
  deepseekRule("deepseek-v4.1-flash", "v4[-_.]1[-_.]flash"),
  deepseekRule("deepseek-v3", "(?:v3|chat)"),
  deepseekRule("deepseek-r1", "(?:r1|reasoner)"),
  gptRule("gpt-4o", "4o"),
  gptRule("gpt-4o-mini", "4o[-_.]mini"),
  gptRule("gpt-4.1", "4[-_.]1"),
  gptRule("gpt-4.1-mini", "4[-_.]1[-_.]mini"),
  gptRule("gpt-4.5", "4[-_.]5"),
  gptRule("gpt-4-turbo", "4[-_.]turbo"),
  gptRule("gpt-4", "4"),
  gptRule("gpt-3.5-turbo", "3[-_.]5[-_.]turbo"),
  gptRule("o1", "o1"),
  gptRule("o1-mini", "o1[-_.]mini"),
  gptRule("o3-mini", "o3[-_.]mini"),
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
    canonical: "claude-3-opus",
    matches: {
      regex: "^claude-3(?:[.-]0)?-opus$",
    },
  },
  {
    canonical: "claude-opus-4",
    matches: {
      regex: "^claude-(?:opus-4|4-opus|opus)$",
    },
  },
  {
    canonical: "claude-opus-4.1",
    matches: {
      regex: "^claude-opus-4[.-]1$",
    },
  },
  {
    canonical: "claude-opus-4.5",
    matches: {
      regex: "^claude-opus-4[.-]5$",
    },
  },
  {
    canonical: "claude-opus-4.6",
    matches: {
      regex: "^claude-opus-4[.-]6$",
    },
  },
  {
    canonical: "claude-opus-4.7",
    matches: {
      regex: "^claude-opus-4[.-]7$",
    },
  },
  {
    canonical: "claude-opus-4.8",
    matches: {
      regex: "^claude-opus-4[.-]8$",
    },
  },
  {
    canonical: "claude-opus-5",
    matches: {
      regex: "^claude-opus-5$",
    },
  },
  {
    canonical: "claude-3-7-sonnet",
    matches: {
      regex: "^claude-3(?:[.-]7)-sonnet$",
    },
  },
  {
    canonical: "claude-3-haiku",
    matches: {
      regex: "^claude-3(?:[.-]0)?-haiku$",
    },
  },
  mistralRule("mistral-large", "large"),
  mistralRule("mistral-small-3.1-24b-instruct", "small[-_.]3[-_.]1[-_.]24b"),
];

export const SEED_CANONICAL_REGISTRY = new CanonicalRegistry(SEED_CANONICAL_RULES);
