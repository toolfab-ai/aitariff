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

    return modelId;
  }
}
