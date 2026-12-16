export interface CanonicalRule {
  canonical: string;
  matches: {
    substrings?: string[];
    regex?: string;
  };
}

interface CompiledRule {
  canonical: string;
  substrings: string[];
  regex: RegExp | null;
}

export function fallbackCanonical(modelId: string): string {
  let s = modelId.toLowerCase().trim();

  // 1. Take the trailing path segment after / (drops provider prefixes or org paths e.g. "azure_ai/", "cloudflare/@cf/")
  const segments = s.split("/");
  let base = segments[segments.length - 1] ?? s;

  // 2. Normalize Docker/Ollama colon syntax: e.g. "gpt-oss:120b-cloud" -> "gpt-oss-120b-cloud"
  base = base.replace(/:/g, "-");

  // 3. Drop leading vendor prefix dot/hyphen patterns:
  // e.g. "openai.gpt-oss-120b" -> "gpt-oss-120b"
  // e.g. "databricks-gpt-oss-120b" -> "gpt-oss-120b"
  // e.g. "fw-gpt-oss-120b" -> "gpt-oss-120b"
  base = base.replace(
    /^(?:openai|anthropic|databricks|deepseek|meta|mistral|google|amazon|cohere|ai21|together|fireworks|fw|azure|bedrock|cloudflare|groq|qwen)[._-]/i,
    "",
  );

  // 4. Drop publisher / org name duplicates:
  base = base.replace(
    /^(?:meta-llama|deepseek-ai|mistralai|google|qwen|anthropic)[._-]/i,
    "",
  );

  // 5. Drop date stamps (-YYYYMMDD or -MMDD, e.g. -20241022, -0813, -0731, -1017)
  base = base.replace(/-\d{8}$/, "");
  base = base.replace(/-\d{4}$/, "");

  // 6. Drop quantization and format tags:
  // -mxfp-gguf, -mxfp4-gguf, -mxfp, -gguf, -awq, -gptq, -exl2, -fp8, -fp16, -bf16, -int4, -int8, -bnb
  base = base.replace(
    /-(?:mxfp\d*|gguf|awq|gptq|exl2|fp\d+|bf\d+|int\d+|bnb)(?:-(?:gguf|awq|gptq))?$/i,
    "",
  );
  base = base.replace(/-(?:mxfp\d*|gguf)$/i, "");

  // 7. Drop hosting tier & delivery suffixes:
  // -maas, -cloud, -ultra, -fast, -fast-fp4, -turbo, -versatile, -latest, -default, -preview, -online, -free
  base = base.replace(
    /-(?:maas|cloud|ultra|fast|fast-fp4|turbo|versatile|latest|default|preview|online|free)$/i,
    "",
  );
  base = base.replace(/-instruct-turbo$/, "-instruct");
  base = base.replace(/-turbo$/, "");

  // 8. Drop trailing revision indices (-1, -2, etc.)
  base = base.replace(/-\d+$/, "");

  // 9. Clean up double dashes or trailing hyphens
  base = base.replace(/-+/g, "-").replace(/^-|-$/g, "");

  return base;
}

export class CanonicalRegistry {
  private compiledRules: CompiledRule[];

  constructor(rules: CanonicalRule[] = []) {
    this.compiledRules = rules.map((rule) => {
      let regex: RegExp | null = null;
      if (rule.matches.regex) {
        try {
          regex = new RegExp(rule.matches.regex, "i");
        } catch {
          regex = null;
        }
      }
      return {
        canonical: rule.canonical,
        substrings: (rule.matches.substrings ?? []).map((s) => s.toLowerCase()),
        regex,
      };
    });
  }

  resolveCanonical(modelId: string): string {
    const lowerId = modelId.toLowerCase();

    // 1. Check explicit rules against raw modelId
    for (const rule of this.compiledRules) {
      if (rule.regex?.test(modelId)) {
        return rule.canonical;
      }
      for (const sub of rule.substrings) {
        if (lowerId.includes(sub)) {
          return rule.canonical;
        }
      }
    }

    // 2. Perform fallback normalization
    const cleaned = fallbackCanonical(modelId);

    // 3. Re-check explicit rules against cleaned slug
    for (const rule of this.compiledRules) {
      if (rule.regex?.test(cleaned)) {
        return rule.canonical;
      }
      for (const sub of rule.substrings) {
        if (cleaned.includes(sub)) {
          return rule.canonical;
        }
      }
    }

    // 4. Fallback to cleaned base name
    return cleaned;
  }
}
