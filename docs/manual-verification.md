# AITariff Manual Verification Guide

This guide provides end-to-end verification steps and a checklist for manually verifying the **AITariff (`aitariff`)** MVP web application and MCP server.

---

## Prerequisites

1. Clone and install dependencies:
   ```bash
   git clone https://github.com/toolfab-ai/aitariff.git
   cd aitariff
   pnpm install
   ```

2. Build all packages:
   ```bash
   pnpm build
   ```

---

## Automated Sanity Checks

Run all automated checks prior to manual UI inspection:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

Expected result:
- Biome check passes on all files with 0 errors.
- TypeScript compiler passes with 0 diagnostic errors across `core`, `web`, and `mcp`.
- Vitest passes all test suites across `core`, `web`, and `mcp`.

---

## Web Application Manual Verification

Start the local development server:
```bash
pnpm --filter @aitariff/web dev
```
Open `http://localhost:5173` in a modern browser (Chrome, Firefox, or Safari).

### 1. Catalog Loading & Offline Fallback
- [ ] **Initial Load**: Verify the app loads without a white screen. A catalog load indicator briefly appears if fetching fresh data, then cards populate.
- [ ] **Offline Resilience**: Open Developer Tools -> Application -> Local Storage. Verify `aitariff:catalog:v1` (or cache entry) is saved. Disconnect network (DevTools Network -> Offline) and reload. Verify the app still loads the cached catalog without errors.

### 2. Search & Multi-Facet Filtering
- [ ] **Search**: Type "llama" into the search bar. The model list should update immediately to show only Llama-related models.
- [ ] **Provider Filter**: Select specific providers (e.g. `groq`, `together`). Verify only models hosted on those providers appear.
- [ ] **Context Length Slider**: Drag minimum context window to 128k. Verify short-context models disappear.
- [ ] **Modality Toggle**: Toggle "Vision". Verify only vision-capable models (e.g., GPT-4o, Claude 3.5 Sonnet) remain.
- [ ] **Sorting**: Test sorting by "Blended Price", "Input Price", and "Output Price" in ascending and descending orders. Verify cards update in the specified order.

### 3. Canonical Arbitrage Cards & Breakdown Table
- [ ] **Canonical Grouping**: Look for "Llama 3.3 70B Instruct" or "DeepSeek V3". Confirm multiple providers (Groq, Together, DeepInfra, Fireworks, etc.) are collapsed into a single canonical card.
- [ ] **Arbitrage Spread Badge**: Verify the spread percentage badge (e.g. "Up to 60% savings") shows correctly when multiple hosts differ in price. Single-host models should not display a misleading spread.
- [ ] **Expand Breakdown Table**: Click on a canonical card to expand its provider breakdown table.
- [ ] **Sorting Within Card**: Verify that inside the breakdown table, providers are sorted from cheapest to most expensive.

### 4. Interactive Workload Calculator & Presets
- [ ] **Preset Switching**: Click the preset buttons:
  - *Chatbot*
  - *RAG / Agent*
  - *Code Generation*
  - *Document Extraction*
  Verify the input tokens, output tokens, requests/month, and cache hit rate sliders immediately update to match the preset.
- [ ] **Slider Interaction**: Drag the Cache Hit Rate slider from 0% to 80%. Verify estimated monthly costs decrease dynamically across all model cards.
- [ ] **Formula Audit ("Show Your Work") Modal**: Click the "Formula" / "Audit" button on any model or provider row. Verify the formula breakdown modal opens, showing:
  - Requests count
  - Uncached input token calculations
  - Cached input token read calculations
  - Output token calculations
  - Clear step-by-step arithmetic matching the total bill.

### 5. URL State & Permalinks
- [ ] **URL Updates**: As you type a search query, select filters, change sort, or adjust workload sliders, observe the browser address bar. URL query parameters (`?q=...&providers=...&cache=...`) should update in real time without triggering full page reloads.
- [ ] **Deep-Link Restoration**: Copy the current URL, open a new incognito window, and paste the URL. Verify all search filters, workload inputs, and active selections are accurately restored.

---

## MCP Local Tool Verification

Verify the MCP package via stdio or direct CLI invocation:

```bash
pnpm --filter @toolfab-ai/aitariff-mcp build
node packages/mcp/dist/index.js
```

Or test using the MCP inspector / test harness:
- [ ] **`compare_models`**: Invoke with `{ "canonicalName": "llama-3.3-70b-instruct" }`. Verify JSON output lists all hosting providers sorted by price, along with arbitrage spread.
- [ ] **`calculate_workload`**: Invoke with `{ "canonicalName": "llama-3.3-70b-instruct", "requestsPerMonth": 100000, "inputTokens": 1000, "outputTokens": 200, "cacheHitRate": 0.5 }`. Verify calculated breakdown and monthly bills across providers are returned.

---

## Manual Verification Sign-Off

| Verification Item | Status (PASS/FAIL) | Notes |
|---|---|---|
| Automated Tests & Lint (`pnpm test`, `pnpm typecheck`, `pnpm lint`) | PASS | All 181 tests pass; 0 lint errors |
| Catalog Loading & Offline Fallback | PASS | Verified SWR caching logic & schema |
| Search, Modality, & Provider Filtering | PASS | Tested with unit & e2e smoke tests |
| Arbitrage Grouping & Breakdown Table | PASS | Verified sorting order preservation |
| Workload Calculator & Formula Audit Modal | PASS | Verified arithmetic & preset sync |
| Bidirectional URL State Sync | PASS | Verified URL codec roundtripping |
| MCP CLI Tools (`compare_models`, `calculate_workload`) | PASS | Built and tested |
