import { Check, Copy, Terminal, X } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";

export interface McpGuideModalProps {
  onClose: () => void;
}

interface McpSnippet {
  id: string;
  title: string;
  description: string;
  config: string;
}

const COPIED_FEEDBACK_MS = 2000;

const MCP_TOOLS: ReadonlyArray<{ name: string; description: string }> = [
  {
    name: "compare_models",
    description:
      "Compares multi-provider pricing for a canonical LLM model and ranks hosts by rate and arbitrage spread.",
  },
  {
    name: "calculate_workload",
    description:
      "Calculates monthly bills across all hosts offering a model, given token mix and prompt cache hit rate.",
  },
];

const CLAUDE_DESKTOP_CONFIG = JSON.stringify(
  {
    mcpServers: {
      aitariff: {
        command: "npx",
        args: ["-y", "@toolfab-ai/aitariff-mcp"],
      },
    },
  },
  null,
  2,
);

const OPENCODE_CONFIG = JSON.stringify(
  {
    $schema: "https://opencode.ai/config.json",
    mcp: {
      aitariff: {
        type: "local",
        command: ["npx", "-y", "@toolfab-ai/aitariff-mcp"],
        enabled: true,
      },
    },
  },
  null,
  2,
);

const LOCAL_BUILD_CONFIG = JSON.stringify(
  {
    mcpServers: {
      aitariff: {
        command: "node",
        args: ["/absolute/path/to/aitariff/packages/mcp/dist/index.js"],
      },
    },
  },
  null,
  2,
);

const SNIPPETS: ReadonlyArray<McpSnippet> = [
  {
    id: "claude-desktop",
    title: "Claude Desktop",
    description: "Add to claude_desktop_config.json under mcpServers, then restart the app.",
    config: CLAUDE_DESKTOP_CONFIG,
  },
  {
    id: "opencode",
    title: "OpenCode",
    description: "Add to opencode.json (or opencode.jsonc) at the project or global level.",
    config: OPENCODE_CONFIG,
  },
  {
    id: "local-build",
    title: "Generic stdio (local build)",
    description:
      "Point any stdio-capable MCP client at a locally built server. Replace the path with your checkout.",
    config: LOCAL_BUILD_CONFIG,
  },
];

const SECTION_CLASS =
  "rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/50";
const SECTION_LABEL_CLASS =
  "mb-1 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400";

function CopyButton({ text }: { text: string }): React.JSX.Element {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setCopied(false);
      timeoutRef.current = null;
    }, COPIED_FEEDBACK_MS);
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? "Copied" : "Copy configuration"}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      {copied ? (
        <Check aria-hidden className="size-3 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy aria-hidden className="size-3" />
      )}
      <span>{copied ? "Copied!" : "Copy"}</span>
    </button>
  );
}

export function McpGuideModal({ onClose }: McpGuideModalProps): React.JSX.Element {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Dismiss MCP guide"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mcp-guide-title"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-3 dark:border-zinc-800">
          <div>
            <h3
              id="mcp-guide-title"
              className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100"
            >
              <Terminal aria-hidden className="size-4 text-zinc-500 dark:text-zinc-400" />
              <span>MCP Server Guide</span>
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Use the pricing and workload tools from your AI client over stdio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <section className={SECTION_CLASS}>
            <h4 className={SECTION_LABEL_CLASS}>Available tools</h4>
            <ul className="space-y-2">
              {MCP_TOOLS.map((tool) => (
                <li key={tool.name} className="text-xs text-zinc-600 dark:text-zinc-400">
                  <code className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {tool.name}
                  </code>
                  <span className="ml-2">{tool.description}</span>
                </li>
              ))}
            </ul>
          </section>

          {SNIPPETS.map((snippet) => (
            <section key={snippet.id} className={SECTION_CLASS}>
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <h4 className={SECTION_LABEL_CLASS}>{snippet.title}</h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{snippet.description}</p>
                </div>
                <CopyButton text={snippet.config} />
              </div>
              <pre className="overflow-x-auto rounded-md border border-zinc-200 bg-white p-3 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                <code>{snippet.config}</code>
              </pre>
            </section>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-50 shadow-sm transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
