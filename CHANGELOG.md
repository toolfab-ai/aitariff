# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [@aitariff/web 0.1.1] - 2026-12-17

### Added
- MCP server guide modal with a header button, explaining how to connect the `@toolfab-ai/aitariff-mcp` server to AI coding agents.

## [@toolfab-ai/aitariff-mcp 0.1.0] - 2026-12-17

First npm release of the `@toolfab-ai/aitariff-mcp` stdio Model Context Protocol server, published via the tag-driven `mcp/v*` workflow.

### Added
- `@toolfab-ai/aitariff-mcp` published to npm as a self-contained esbuild bundle (`dist/index.js`) with the `aitariff-mcp` binary, runnable via `npx -y @toolfab-ai/aitariff-mcp`.
- npm release workflow (`.github/workflows/publish-mcp.yml`) triggered by `mcp/v*` tags, verifying the tag matches the package version before publishing with provenance.

### Changed
- Rename monorepo packages to `@aitariff/core`, `@aitariff/web`, and `@aitariff/mcp` (previously `@llm-comparator/*`).

## [0.1.0] - 2026-12-16

Web & core MVP release. The `@llm-comparator/mcp` package is post-MVP and experimental: it is included in the repository but is not part of the 0.1.0 MVP scope, and its version remains `0.0.0`.

### Added
- Monorepo workspace setup using pnpm workspaces with `@llm-comparator/core`, `@llm-comparator/web`, and `@llm-comparator/mcp`.
- Pure TypeScript core calculation and normalization engine (`@llm-comparator/core`):
  - Canonical `ModelPrice`, `Catalog`, and `WorkloadInput` schemas with Zod runtime validation.
  - Rate conversion utilities (`perTokenToPerM`, `perMToTokens`) preserving IEEE 754 precision.
  - High-fidelity compound workload bill calculator (`computeMonthlyBill`) factoring in uncached input, cached input read discounts, and output costs.
  - 3:1 blended price calculator (`blendedPrice`), ascending monthly bill sorting (`rankByMonthlyBill`), and cross-host arbitrage spread metrics (`arbitrageSpread`).
  - Extensible `LiteLLMAdapter` ingesting LiteLLM pricing catalog, dereferencing multi-hop aliases with cycle detection, and filtering non-conversational modalities.
  - Canonical alias registry and seed definitions for top open-weight and proprietary models (Llama 3.3 70B, DeepSeek V3/R1, Claude 3.5 Sonnet, GPT-4o, etc.).
  - In-memory query engine (`searchModels`, `filterModels`, `sortModels`) delivering sub-5ms query performance on 3,000+ items.
  - URL state codec (`encodeUrlState`, `decodeUrlState`) for lossless query parameter serialization.
- Vite + React SPA (`@llm-comparator/web`):
  - SWR catalog loader hook with offline `localStorage` snapshot persistence and background revalidation.
  - Canonical model arbitrage cards with expandable per-host breakdown tables.
  - Workload calculator with live sliders and 4 standard presets (*Chatbot*, *RAG / Agent*, *Code Generation*, *Document Extraction*).
  - Multi-facet filter panel with live search, provider multi-select, vision toggle, and context window slider.
  - "Show Your Work" formula audit modal decomposing individual cost components with arithmetic substitutions.
  - Bidirectional browser URL parameter synchronization via `useUrlState`.
- Local stdio Model Context Protocol (MCP) tool package (`@llm-comparator/mcp`):
  - `compare_models` tool for comparing provider pricing and spread for canonical models.
  - `calculate_workload` tool for estimating monthly bills across hosts for a custom workload.
- Comprehensive manual verification guide and checklist (`docs/manual-verification.md`).
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) for linting, typechecking, testing, and building.

### Fixed
- Fixed canonical arbitrage card ordering in `ModelTable` to preserve user-selected sort criteria.
- Updated `ModelTable.test.tsx` test fixtures to match `ModelPrice` schema specifications.
