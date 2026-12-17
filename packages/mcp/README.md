# @toolfab-ai/aitariff-mcp

Model Context Protocol (MCP) stdio server for AITariff. It lets AI coding agents compare LLM host prices and calculate monthly workload costs.

## Usage

Run directly with `npx` (no install required):

```bash
npx -y @toolfab-ai/aitariff-mcp
```

### Agent configuration

```json
{
  "mcpServers": {
    "aitariff": {
      "command": "npx",
      "args": ["-y", "@toolfab-ai/aitariff-mcp"]
    }
  }
}
```

## Tools

- `compare_models({ canonicalName })`: ranks all hosting providers for a model and reports price variance.
- `calculate_workload({ canonicalName, requestsPerMonth, inputTokens, outputTokens, cacheHitRate })`: returns effective monthly bills across all providers for a given token mix.

## Development

From the monorepo root:

```bash
pnpm install
pnpm --filter @toolfab-ai/aitariff-mcp build
node packages/mcp/dist/index.js
```

## License

MIT. See [LICENSE](./LICENSE).
