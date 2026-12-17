# AITariff (`aitariff`)

> **"Stop guessing your AI bills. Find the cheapest host for any model, model real cache economics, and share auditable FinOps calculations with one click."**

Target deployment: `toolfab.github.io/aitariff`  
Status: MVP v0.0.0

---

## What is AITariff?

**AITariff** is a zero-tracking, 100% client-side, open-source arbitrage calculator and procurement comparator for Large Language Models.

It runs entirely in the browser, loads an in-memory catalog in milliseconds, collapses identical open-weight models across all hosting providers (Together, Groq, Fireworks, Bedrock, etc.) to uncover price spreads, and serializes all configuration parameters into shareable URL permalinks.

---

## Monorepo Architecture

This repository is organized as a pnpm monorepo:

- **`packages/core` (`@llm-comparator/core`)**: Pure TypeScript calculation engine, LiteLLM pricing adapter, canonical model registry, unit normalizer, in-memory query engine, and URL state codec. Zero DOM dependencies.
- **`packages/web` (`@llm-comparator/web`)**: Vite + React + SWR client-side single page app featuring canonical arbitrage cards, workload cost calculator, multi-facet filtering, formula audit modal, and bidirectional URL synchronization.
- **`packages/mcp` (`@llm-comparator/mcp`)**: Model Context Protocol (MCP) local stdio CLI tool exposing model comparison and workload calculation tools to AI coding agents.

---

## Getting Started

### Prerequisites

- Node.js >= 26
- pnpm >= 12.8.1

*(Note: Do not use `nvm`; use `pnpm` directly as the package and runtime manager).*

### Installation & Build

```bash
# Clone the repository
git clone https://github.com/toolfab/aitariff.git
cd aitariff

# Install dependencies across all packages
pnpm install

# Build all packages (core, web, mcp)
pnpm build

# Run test suites
pnpm test

# Check types and lint
pnpm typecheck
pnpm lint
```

### Running the Web Application

```bash
pnpm dev
# Or target web directly:
# pnpm --filter @llm-comparator/web dev
```

Open your browser at `http://localhost:5173`.

### Manual Verification

For full manual verification steps and the verification checklist, refer to [`docs/manual-verification.md`](docs/manual-verification.md).

### Running the MCP Tool (Stdio)

The `@llm-comparator/mcp` server can be executed locally over stdio:

```bash
pnpm --filter @llm-comparator/mcp build
node packages/mcp/dist/index.js
```

Or configure in your agent's MCP settings:
```json
{
  "mcpServers": {
    "aitariff": {
      "command": "node",
      "args": ["/path/to/aitariff/packages/mcp/dist/index.js"]
    }
  }
}
```

Exposed MCP Tools:
- `compare_models({ canonicalName })`: Ranks all hosting providers for a model and outputs price variance.
- `calculate_workload({ canonicalName, requestsPerMonth, inputTokens, outputTokens, cacheHitRate })`: Returns effective monthly bills across all providers for your specific token mix.
