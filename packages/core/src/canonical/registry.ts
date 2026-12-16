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

const CLAUDE_MODEL_RE =
  /^claude-(?:(\d+)(?:[.-](\d+))?-(opus|sonnet|haiku)|(opus|sonnet|haiku)-(\d+)(?:[.-](\d+))?)$/;

function canonicalClaude(base: string): string | null {
  const m = CLAUDE_MODEL_RE.exec(base);
  if (!m) return null;

  const familyLast = m[1] !== undefined;
  const family = (familyLast ? m[3] : m[4]) ?? "";
  const major = Number(familyLast ? m[1] : m[5]);
  const rawMinor = familyLast ? m[2] : m[6];
  const minor = rawMinor && rawMinor !== "0" ? rawMinor : undefined;

  if (major < 4) {
    return minor ? `claude-${major}-${minor}-${family}` : `claude-${major}-${family}`;
  }
  return minor ? `claude-${family}-${major}.${minor}` : `claude-${family}-${major}`;
}

// Removes a vendor / hosting prefix, but keeps the original name when the remainder would start
// with a digit: a bare version such as "3-32b" or "3.7-max" is never a canonical model name.
function stripVendorPrefix(base: string, prefix: RegExp): string {
  const stripped = base.replace(prefix, "");
  return /^\d/.test(stripped) ? base : stripped;
}

export function fallbackCanonical(modelId: string): string {
  const s = modelId.toLowerCase().trim();

  // 1. Take the trailing path segment after / (drops provider prefixes or org paths e.g. "azure_ai/", "cloudflare/@cf/")
  const segments = s.split("/");
  let base = segments[segments.length - 1] ?? s;

  // 2. Drop AWS regional / cross-region inference prefixes:
  // e.g. "au.anthropic.claude-opus-4" -> "anthropic.claude-opus-4"
  // e.g. "global.anthropic.claude-opus-4-5-20251101-v1:0" -> "anthropic.claude-opus-4-5-20251101-v1:0"
  base = base.replace(/^(?:us|us-gov|eu|apac|au|jp|ca|global|cr)\.(?=[a-z0-9-]+\.)/, "");

  // 3. Drop Vertex AI "@" tags: e.g. "claude-opus-4-5@20251101" -> "claude-opus-4-5", "claude-opus-4-6@default" -> "claude-opus-4-6"
  base = base.replace(/@.*$/, "");

  // 4. Drop Bedrock version suffixes before date stamps:
  // "-v1:0" always, "-v1" only for Claude or dated ids so that "deepseek-v3" keeps its version
  base = base.replace(/-v\d+:\d+$/, "");
  base = base.replace(/:0$/, "");
  base = base.replace(/(claude-.*|-\d{8})-v\d+$/, "$1");

  // 5. Drop reasoning-mode suffixes: e.g. "claude-opus-4-8-think" -> "claude-opus-4-8"
  base = base.replace(/-think(?:ing)?$/, "");

  // 6. Normalize Docker/Ollama colon syntax: e.g. "gpt-oss:120b-cloud" -> "gpt-oss-120b-cloud"
  base = base.replace(/:/g, "-");

  // 7. Drop leading hosting / vendor prefix dot/hyphen patterns. Model family names (llama, qwen,
  // deepseek, mistral, glm, ...) are never listed here.
  // e.g. "openai.gpt-oss-120b" -> "gpt-oss-120b"
  // e.g. "databricks-gpt-oss-120b" -> "gpt-oss-120b"
  base = stripVendorPrefix(
    base,
    /^(?:openai|anthropic|databricks|amazon|cohere|ai21|together|fireworks|fw|azure|bedrock|cloudflare|groq|alibaba|vercel|kyma|cerebras)[._-]/i,
  );

  // 8. Normalize publisher / org prefixes that precede a model family name:
  // e.g. "meta-llama-3.3-70b" -> "llama-3.3-70b", "meta.llama3-70b" -> "llama-3-70b"
  // e.g. "deepseek-ai-deepseek-v3" -> "deepseek-v3"
  base = base.replace(/^meta[._-]llama(?=\d|[._-])/i, "llama");
  base = base.replace(/^llama(?=\d)/, "llama-");
  base = stripVendorPrefix(base, /^(?:deepseek-ai|mistralai|google)[._-]/i);

  // 9. Drop date stamps (-YYYYMMDD, -YYYY-MM-DD or -MMDD, e.g. -20241022, -2024-08-06, -0813, -1017)
  base = base.replace(/-\d{8}$/, "");
  base = base.replace(/-\d{4}-\d{2}-\d{2}$/, "");
  base = base.replace(/-\d{4}$/, "");

  // 10. Drop preview / experimental tags with optional numeric qualifiers:
  // e.g. "gemini-2.5-flash-lite-preview-06-17" -> "gemini-2.5-flash-lite"
  // e.g. "gemini-2.0-flash-exp" -> "gemini-2.0-flash"
  // Non-numeric qualifiers such as "-preview-tts" or "-image-preview" are kept (distinct models)
  base = base.replace(/-(?:preview|exp(?:erimental)?)(?:-\d+)*$/, "");

  // 11. Normalize dash-separated single-digit version numbers to dots (Claude ids are left to step 12):
  // e.g. "gemini-2-5-pro" -> "gemini-2.5-pro", "llama-3-1-8b" -> "llama-3.1-8b", "deepseek-v4-1-flash" -> "deepseek-v4.1-flash"
  // Fireworks-style "v3p3" versions are dotted too: "llama-v3p3-70b" -> "llama-3.3-70b"
  if (!base.startsWith("claude-")) {
    base = base.replace(/-v(\d+)p(\d+)(?=-|$)/g, "-$1.$2");
    base = base.replace(/(?<=[a-z-])(\d)-(\d)(?=-|$)/g, "$1.$2");
  }

  // 10. Drop quantization and format tags:
  // -mxfp-gguf, -mxfp4-gguf, -mxfp, -gguf, -awq, -gptq, -exl2, -fp8, -fp16, -bf16, -int4, -int8, -bnb
  base = base.replace(
    /-(?:mxfp\d*|gguf|awq|gptq|exl2|fp\d+|bf\d+|int\d+|bnb)(?:-(?:gguf|awq|gptq))?$/i,
    "",
  );
  base = base.replace(/-(?:mxfp\d*|gguf)$/i, "");

  // 11. Drop hosting tier & delivery suffixes:
  // -maas, -cloud, -ultra, -fast, -fast-fp4, -turbo, -versatile, -latest, -default, -preview, -online, -free
  base = base.replace(
    /-(?:maas|cloud|ultra|fast|fast-fp4|versatile|latest|default|preview|online|free)$/i,
    "",
  );
  base = base.replace(/-instruct-turbo$/, "-instruct");
  // "gpt-3.5-turbo" and "gpt-4-turbo" name distinct models, so their "-turbo" is kept
  if (!base.startsWith("gpt-")) base = base.replace(/-turbo$/, "");

  // 12. Canonicalize Claude family names (before generic revision stripping, which would
  // turn "claude-opus-4" into "claude-opus" and "claude-opus-4-1" into "claude-opus-4")
  // e.g. "claude-4-opus" -> "claude-opus-4", "claude-opus-4-5" -> "claude-opus-4.5", "claude-3-opus" -> "claude-3-opus"
  const claude = canonicalClaude(base);
  if (claude) return claude;

  // 13. Drop trailing revision indices (-1, -2, etc.)
  base = base.replace(/-\d+$/, "");

  // 14. Clean up double dashes or trailing hyphens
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
