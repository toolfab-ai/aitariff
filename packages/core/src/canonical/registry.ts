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

const CLOUD_VENDOR_PREFIX_RE = /^(?:anthropic|amazon|meta|mistral|cohere|ai21)\./;
const DEEPSEEK_PREFIX_RE = /^deepseek\./;
const VERSION_TAG_RE = /:\d+$/;
const DATE_TAG_PATTERNS: RegExp[] = [/-\d{4}-\d{2}-\d{2}$/, /-\d{8}(?:-v\d+)?$/, /-\d{4}$/];
const ROUTING_TAG_RE = /-(?:latest|default|versatile|fast-fp4|fast|turbo|preview)$/;

function stripRepeatedly(name: string, pattern: RegExp): string {
  let current = name;
  let next = current.replace(pattern, "");
  while (next !== current) {
    current = next;
    next = current.replace(pattern, "");
  }
  return current;
}

function normalizeModelName(modelId: string): string {
  const segments = modelId.split("/");
  let name = (segments[segments.length - 1] ?? modelId).toLowerCase();

  name = name.replace(VERSION_TAG_RE, "");
  name = name.replace(CLOUD_VENDOR_PREFIX_RE, "").replace(DEEPSEEK_PREFIX_RE, "deepseek-");

  for (const pattern of DATE_TAG_PATTERNS) {
    name = stripRepeatedly(name, pattern);
  }
  return stripRepeatedly(name, ROUTING_TAG_RE);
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
    const explicit = this.matchRules(modelId);
    if (explicit !== undefined) {
      return explicit;
    }

    const baseName = normalizeModelName(modelId);
    return this.matchRules(baseName) ?? baseName;
  }

  private matchRules(modelId: string): string | undefined {
    const lowerId = modelId.toLowerCase();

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

    return undefined;
  }
}
