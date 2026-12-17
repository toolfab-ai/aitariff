# AITariff — Market Research & Differentiation

> **Naming history:** originally published as *AITariff (LLM Comparator)*. The project is now named *AITariff*; the old working name `llm-comparator` is retained only in historical references.

Status: updated v0.2 (incorporating live web verification & competitive audit, Dec 2026)  
Scope: internal strategy document for the `AITariff` (`aitariff`) client-side app (target deployment: `toolfab.github.io/aitariff`).  
Verification method: live HTTP audit, site source inspection, and web search verification (December 2026).

---

## 1. Executive Summary

Developers, platform engineers, and FinOps teams choosing an LLM face an increasingly complex and fragmented pricing landscape. The pricing problem has evolved past simple "price per million tokens":

1. **Multi-host commodity arbitrage:** High-quality open-weight models (Llama 3.3, Qwen 2.5, DeepSeek V3/R1, Mistral Large) are hosted across 10–25+ providers (Together, Groq, Fireworks, DeepInfra, Nebius, Lepton, Hyperbolic, Novita, AWS Bedrock, Azure, GCP Vertex, etc.) with price spreads frequently exceeding **3x to 5x** for the exact same weights.
2. **Multi-dimensional token pricing mechanics:** Real costs are determined by:
   - **Input vs. Output asymmetry** (output tokens are 2x to 5x costlier than inputs).
   - **Prompt caching:** Cache-read discounts range from 50% to 90%, while cache-write pricing varies (or carries TTL storage fees).
   - **Batch API processing:** Asynchronous 24h batch APIs typically yield 50% flat discounts.
   - **Reasoning / "thinking" tokens:** Models like o1/o3-mini and DeepSeek-R1 bill hidden chain-of-thought tokens at full output rates, causing real costs to surge unpredictably if not modeled explicitly.
3. **Tool fatigue & trust deficits:** Most existing web tools either push routing marketplaces with affiliate kickbacks, hide their math behind closed black-box calculators, or present flat catalogs that force manual cross-tab spreadsheet collation.

### Where Existing Tools Land

- **Artificial Analysis:** Gold standard for latency, TTFT, quality evals, and fixed-benchmark Cost-per-Task; lacks dynamic user-configured workload cost calculators and cross-host price arbitrage rankings.
- **OpenRouter:** Leading aggregator and gateway (700+ listings), but fundamentally an API broker/reseller with separate model entries and proprietary routing fees rather than an uncompromised procurement optimizer.
- **LiteLLM Model Prices JSON:** The de facto community ground truth, but strictly headless developer data with no user interface.
- **llm-prices.com:** Snappy URL-hash-synced price table with a basic calculator, but completely lacks multi-attribute filtering (context, modality, provider) and canonical model arbitrage grouping.
- **llmrates.ai:** Broad catalog (2,900+ models, 31 providers) with cached input columns and batch flags, but retains flat listings without cross-host canonical consolidation.
- **llmproviders.ai:** Multi-calculator suite (192 models, 22 providers) including monthly projections and subscription comparisons, but closed-source and lacking instant client-side auditability.
- **TokenRates (tokenrates.dev):** Polished interactive UI with slider estimators and compliance filters (SOC2, HIPAA), but lacks prompt caching modeling, collapses no canonical models, and is monetized via affiliate/sponsor funnels.
- **BenchLM / aiapiprices:** Emerging niche calculators exploring formula transparency and peak/off-peak pricing, validating the market demand for mathematical transparency.

### Our Opportunity: AITariff

**AITariff** is a **zero-tracking, 100% client-side, open-source arbitrage calculator and procurement comparator** that:

1. **Groups identical canonical open-weight models** across all hosts into a unified view, highlighting lowest price, price spread, and cheapest provider for the user's workload.
2. **Models compound token pricing mechanics:** Input/Output ratio, Prompt Cache hit ratios, Batch API offloading, and Reasoning/Thinking token multipliers.
3. **Composes multi-constraint filters** (context window, modality, reasoning, provider allow-list, compliance) in memory with sub-50ms SWR responsiveness.
4. **Maintains 100% URL-shareable state:** Entire setups, sliders, filter states, and active comparisons serialize directly into shareable permalinks.
5. **Radical transparency & auditability:** Shows exact step-by-step mathematical formulas, data provenance timestamps, and direct upstream vendor documentation links, with zero server tracking and zero affiliate bias.

---

## 2. Competitive Landscape & Audit

### 2.1 Artificial Analysis (artificialanalysis.ai)
- **Strengths:** Unrivaled authority in LLM performance benchmarks (throughput tokens/sec, Time to First Token, MMLU/eval quality scores), radar charts, and quality-per-dollar indices.
- **Price view:** Model listings report per-million token rates. Features an overall "Cost per Task" index based on standardized benchmark tasks (factoring input, cached, write, reasoning, and output tokens).
- **Audit Findings:** Their dedicated `/models/price-calculator` endpoint returns 404; there is **no user-facing interactive custom workload calculator**. Users cannot enter their own application token volumes or cache hit ratios. Provider listings exist per model, but there is no "cheapest host for my exact monthly budget" ranking engine.
- **Positioning:** We do not compete with Artificial Analysis on hardware benchmarks; we link out to AA for quality/speed data while serving as the authoritative workload pricing calculator AA lacks.

### 2.2 OpenRouter (openrouter.ai)
- **Strengths:** 700+ active model variants, real-time availability tracking, fallback routing, and integrated API marketplace. Curated `/compare` side-by-side links showing throughput and uptime.
- **Price view:** Shows per-token rates and batch pricing variants as distinct catalog entries (e.g. `:batch`).
- **Audit Findings:** OpenRouter is an API reseller/router. Every host and variant is presented as a separate catalog row or child variation within their gateway. State sharing via `/compare/a/b/c` exists for curated models, but does not provide multi-parameter workload calculation across independent direct hosts.
- **Positioning:** OpenRouter is a provider to be tracked and compared against direct native providers (Together, Groq, Bedrock, etc.), illustrating where users pay an OpenRouter margin vs. direct API keys.

### 2.3 LiteLLM Model Price JSON
- **Strengths:** Community-maintained repository (`model_prices_and_context_window.json`) used by thousands of production LLM proxy deployments. Houses per-token prices, cache read/write rates, context limits, and mode flags.
- **Gaps:** Pure headless data. Keys are provider-prefixed (e.g. `together_ai/meta-llama/Llama-3.3-70B-Instruct`), requiring systematic normalization to deduplicate.
- **Role for AITariff:** Foundational upstream data pipeline asset.

### 2.4 llm-prices.com
- **Strengths:** Ultra-fast, clean, and lightweight.
- **Audit Findings:** *Correcting prior assumptions:* It **does** feature an interactive calculator that accounts for input, cached input, and output tokens, and serializes state into URL hash parameters (`#it=...&cit=...&ot=...`).
- **Gaps:** Filtering is restricted solely to text search and column sorting. Lacks context window filters, modality tags, reasoning flags, provider allow-lists, and canonical model grouping across multiple hosts.

### 2.5 llrates.ai
- **Strengths:** Large catalog (2,958 entries across 31 providers, normalizing to ~1,759 models).
- **Audit Findings:** Includes a dedicated "Cost Planner" supporting cached input tokens (defaulting to 70%), batch flags, off-peak rates, and shareable link copying.
- **Gaps:** The primary UI remains a flat model listing without unified cross-host canonical arbitrage tables. Does not display intermediate calculation formulas.

### 2.6 llmproviders.ai
- **Strengths:** Comprehensive suite of 6 calculators (Monthly Projections, Model Comparison, Subscription vs API, etc.) covering 192 models across 22 providers with data timestamps.
- **Audit Findings:** Supports a cached input share slider (default 30%).
- **Gaps:** Server-rendered Next.js platform; opaque calculation pipelines; lacks instantaneous multi-attribute in-memory query filtering and client-side permalink portability for all filter combos.

### 2.7 TokenRates (tokenrates.dev)
- **Strengths:** Polished Next.js UI with interactive request/token sliders, monthly cost estimation, and procurement compliance tags (HIPAA, SOC2, Zero Data, Open Source).
- **Audit Findings:** *Gaps verified:* Does not model prompt caching discounts or cache-write overheads. Lists models as flat rows without collapsing identical open-weight models across independent hosts. Monetized with affiliate "Get API Key" links, sponsored placements, and newsletter capture.

### 2.8 BenchLM (benchlm.ai) & aiapiprices.com
- **Strengths:** Emerging niche tools that validate specific user pain points:
  - *BenchLM:* Breaks down uncached input, cached input, and output tokens while publishing the exact underlying formula and assumptions.
  - *aiapiprices:* Introduces toggles for peak vs. off-peak pricing and prompt caching.
- **Gaps:** Narrow catalogs, minimal filtering capabilities, and lack of cross-provider arbitrage grouping.

---

## 3. Comprehensive Competitive Matrix

| Dimension / Feature | Artificial Analysis | OpenRouter | llm-prices.com | llmrates.ai | llmproviders.ai | TokenRates | BenchLM | **AITariff (Target)** |
|---|---|---|---|---|---|---|---|---|
| **Canonical Model Arbitrage Grouping** | Partial (Provider tab) | No (Separate listings) | No (Flat list) | No (Flat rows) | No (Flat rows) | No (Flat rows) | No | **Yes (Unified canonical cards/rows with price spreads)** |
| **Custom Workload Calculator** | No (Fixed benchmark only) | No | Yes (Basic) | Yes (Cost Planner) | Yes (Multiple) | Yes (Sliders) | Yes | **Yes (Compound token mechanics)** |
| **Prompt Caching Modeling** | Fixed benchmark | No | Yes (Cached input) | Yes (Hit %) | Yes (Hit %) | No | Yes (Explicit) | **Yes (Hit % + Write/Read costs)** |
| **Batch API Modeling** | No | Variant listed | No | Column flag | No | No | No | **Yes (Async batch % offload slider)** |
| **Reasoning Token Modeling** | In benchmark | No | No | No | No | No | No | **Yes (Adjustable thinking multiplier)** |
| **Multi-Constraint Combinable Filters** | Yes (Bench-focused) | Partial | No (Search only) | Filter chips | Basic | Yes (Tags) | No | **Yes (Combinable AND/OR, in-memory SWR)** |
| **Formula & Math Transparency** | Methodology page | N/A | No | No | No | No | Yes | **Yes (Live interactive math inspection modal)** |
| **Shareable URL State** | No | Path-based (/compare) | Yes (Hash keys) | Yes (Link copy) | Partial | No | No | **Yes (Full deep-linking query schema)** |
| **Business Model & Privacy** | Commercial evals | Marketplace router | Ads / Free | Trackers | Ad/Lead capture | Affiliates/Sponsors | Independent | **100% Client-Side, Zero Tracking, Ad-Free, Open Source** |

---

## 4. Key Developer & FinOps Pain Points

### Pain Point 1: Commodity Model Price Fragmentation (The Arbitrage Gap)
Deploying Llama 3.3 70B, Qwen 2.5 72B, or DeepSeek V3 across different inference providers yields massive cost differences:
- Provider A charges $0.15 / $0.60 per 1M tokens.
- Provider B charges $0.59 / $0.79 per 1M tokens.
- Provider C charges $0.90 / $0.90 per 1M tokens.
On a 100M token/month workload, this spread represents thousands of dollars in variance. No existing tool cleanly ranks: *"For my exact input/output ratio, here are the 12 hosts running this exact model, ordered from lowest to highest monthly bill."*

### Pain Point 2: Naive Calculations Miss Real-World Token Multipliers
Real production LLM billing deviates substantially from `input_price * input_tokens + output_price * output_tokens`:
1. **Prompt Caching:** System prompts and agent memory loops often produce 60–85% cache hit rates. An Anthropic Claude 3.5 Sonnet request with 80% cache hit costs a fraction of its sticker price.
2. **Reasoning Models (o1, o3-mini, DeepSeek-R1):** A user query of 50 tokens may trigger 2,500 invisible thinking tokens billed at output rates. Calculators assuming a 1:1 input/output ratio give misleading estimates.
3. **Batch Workloads:** Offline evaluation, synthetic data generation, and batch summarization receive 50% discounts via OpenAI/Anthropic/DeepSeek batch endpoints.

### Pain Point 3: Opaque Math & Commercial Bias
Developers and FinOps leads cannot paste figures from opaque affiliate-driven sites into procurement memos. They need:
- Auditable arithmetic with formulas explicitly visible.
- Verified provenance: where the price came from, when it was verified, and a link to the primary vendor source.
- Zero commercial incentives or hidden sponsorship bias steering users toward higher-cost providers.

### Pain Point 4: Fragile Sharing & Lost Workflows
FinOps discussions happen in Slack, GitHub PRs, and Notion docs. When an engineer configures a complex scenario (e.g. `Llama 3.3 70B vs DeepSeek V3, context >= 64k, 80% cache hit, 50M tokens/mo`), existing tools fail to serialize this state, forcing screenshots or manual re-entry.

---

## 5. Strategic Differentiating Pillars for AITariff

```
+-----------------------------------------------------------------------------------+
|                                     AITARIFF                                      |
|            The Open-Source, Zero-Tracking LLM Workload & Arbitrage Engine         |
+-----------------------------------------------------------------------------------+
          |                                  |                                  |
          v                                  v                                  v
+-----------------------+          +-------------------+          +---------------------+
| 1. CANONICAL ARBITRAGE|          | 2. REAL WORKLOAD  |          | 3. TRANSPARENCY &   |
|    - Same model,      |          |    CALCULATOR     |             PORTABILITY        |
|      10+ hosts        |          | - Cache read/write|          | - Auditable formula |
|    - Ranked by total  |          | - Batch offload % |          | - SWR client-side   |
|      workload bill    |          | - Reasoning ratio |          | - 100% URL permalink|
+-----------------------+          +-------------------+          +---------------------+
```

### Pillar 1: Canonical Model Arbitrage Engine
- **Canonical Model Entity:** Normalize disparate provider strings (`together/meta-llama/...`, `fireworks/llama-v3p3-70b`, `groq/llama-3.3-70b-versatile`) into a unified canonical ID (`llama-3.3-70b-instruct`).
- **Arbitrage Table & Card View:**
  - Aggregated view: Shows min price, max price, spread percentage, host count, and recommended lowest-cost provider for active workload.
  - Expanded host drill-down: Shows latency/context limits, region/compliance flags, and direct links to host console.

### Pillar 2: High-Fidelity Compound Workload Calculator
- **Interactive Global Parameters:**
  - Monthly request volume (with quick presets: Hobby 10k, Startup 500k, Scale 10M).
  - Average uncached input tokens & output tokens per request.
  - **Prompt Cache Hit Rate Slider (0–95%):** Applies host-specific cache-read prices and cache-write premiums.
  - **Batch Processing Share (0–100%):** Applies provider-specific batch discounts (e.g. 50% for OpenAI, Anthropic, DeepSeek).
  - **Reasoning / Thinking Token Multiplier:** Explicit slider for reasoning models to model internal chain-of-thought token generation.
- **Formula Inspector:** Click any calculated bill to open an interactive "Math Audit Modal" showing the exact formula, variable substitution, and intermediate sums.

### Pillar 3: Multi-Constraint In-Memory Filtering (Sub-50ms SWR)
- **Filters that stack cleanly:**
  - Context Window slider (e.g. $\ge 64\text{k}$, $\ge 128\text{k}$, $\ge 1\text{M}$).
  - Modalities: Text, Vision, Audio, Function Calling, JSON Mode.
  - Model Architecture: Open-Weight vs. Proprietary.
  - Model Capability: General, Coding, Reasoning/Math.
  - Provider Allow-List / Exclude-List (e.g. only EU-compliant or hyperscaler providers).
  - Price Ceiling ($/1M tokens or $/month limit).
- Instant UI response powered by in-memory array filtering over cached catalog data.

### Pillar 4: Deep-Linkable URL Permalinks
- Bi-directional serialization between application state and URL query/hash parameters:
  - Selected models or canonical comparison set (`?models=llama-3.3-70b,deepseek-v3,gpt-4o-mini`).
  - Workload parameters (`?req=1000000&in=1200&out=300&cache=0.7&batch=0.2`).
  - Filter state (`?ctx=64000&vision=1&open=1`).
- Shareable links instantly restore identical numbers, charts, and rankings for effortless inclusion in engineering proposals and procurement reviews.

### Pillar 5: Radical Transparency & Client-Side Privacy
- **Zero Server Backend:** Completely hosted as static GitHub Pages (`toolfab.github.io/aitariff`).
- **No Trackers / No Ads:** No Google Analytics, no Meta Pixel, no affiliate redirection tags.
- **Verifiable Provenance:** Every row references catalog commit SHA, timestamp, and vendor pricing documentation URL.
- **Export Capabilities:** One-click export to clean Markdown, CSV, and JSON for FinOps reports.

---

## 6. Upstream Data Pipeline & Technical Architecture

```
+------------------------------------+
|  LiteLLM JSON Catalog (Daily Cron) |
|  + Curated Vendor Overrides        |
+------------------------------------+
                  |
                  v
+------------------------------------+
|  Build-Time / Edge Normalizer      |
|  - Canonical ID mapping            |
|  - Unit normalization ($ / 1M tok) |
|  - Capability & Cache tags         |
+------------------------------------+
                  |
                  v
+------------------------------------+
|  static/catalog.json (Artifact)    |
+------------------------------------+
                  |
                  v
+------------------------------------+
|  Client Browser (SWR Fetch)        |
|  - In-Memory SQLite/JSON Index     |
|  - LocalStorage / IndexedDB Fallback|
|  - 100% Client-Side React/Solid UI |
+------------------------------------+
```

1. **Daily Ingestion Job:** GitHub Actions cron fetches `model_prices_and_context_window.json` from LiteLLM and runs a static normalizer script.
2. **Canonical Mapping Dictionary:** A version-controlled YAML/JSON dictionary mapping model substrings and regexes to canonical model families.
3. **Static Output:** Emits a compact, gzip-compressed `catalog.json` served directly from GitHub Pages CDN.
4. **Browser Runtime:** Browser loads the catalog, caches it in `IndexedDB`, and revalidates in the background (SWR pattern). If network fails, the app functions 100% offline.

---

## 7. Roadmap & Next Steps

1. [x] Complete competitive audit and verify live tool capabilities (December 2026).
2. [ ] Formulate **Pitch Document (`pitch.md`)** detailing unique positioning, value propositions, and messaging architecture.
3. [ ] Define the OpenSpec proposal for `aitariff` data schema and UI components.
4. [ ] Construct seed Canonical Alias Mapping table for top 40 open-weight and proprietary models.
5. [ ] Implement core math evaluation library with 100% unit test coverage against vendor documentation.
