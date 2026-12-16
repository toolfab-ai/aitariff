# Pitch: AITariff (`aitariff`)

> **"Stop guessing your AI bills. Find the cheapest host for any model, model real cache & batch economics, and share auditable FinOps calculations with one click."**

Target URL: `toolfab.github.io/aitariff`  
Status: Strategy & Product Pitch v1.0  
Audience: AI Engineers, Platform Leads, FinOps Practitioners, CTOs  

---

## 1. The Core Problem: The LLM Pricing Fog

Picking an LLM stack in 2026 is no longer a simple choice between GPT-4o and Claude Sonnet.

The AI API market has split into two turbulent realities:
1. **Commodity Model Arbitrage:** The most popular open-weight models (Llama 3.3 70B, DeepSeek V3/R1, Qwen 2.5 72B, Mistral Large) are hosted by 10 to 25+ independent inference clouds. The price for the *exact same model weights* varies by **300% to 500%** between providers.
2. **Compound Token Economics:** Sticker rates ($/1M tokens) are deceptive. Modern architectures depend on **Prompt Caching** (discounts up to 90%), **Batch APIs** (50% off), and **Reasoning Models** (thousands of hidden internal chain-of-thought tokens). A workload with an 80% cache hit rate completely upends vendor price rankings.

### Why Existing Tools Fail
- **Benchmark Sites (Artificial Analysis):** Exceptional for throughput and MMLU quality scores, but offer zero custom workload bill modeling for user-specific input/output/cache mixes.
- **Router Marketplaces (OpenRouter):** They are brokers, not neutral calculators. They list host variants separately with routing markups and funnel users into their own API key gateway.
- **Price Tables (llm-prices, llmrates, TokenRates):** They present hundreds of disconnected flat rows. They don't collapse identical open-weight models into an arbitrage view, often miss prompt caching and batch discounts, and monetize through affiliate lead-gen or sponsored placements.
- **Spreadsheet Hell:** Teams end up building ad-hoc internal spreadsheets with outdated numbers, copy-pasting numbers across 10 vendor tabs, and arguing over opaque math in Slack.

---

## 2. What is AITariff?

**AITariff** is the **zero-tracking, 100% client-side, open-source arbitrage calculator and procurement comparator** for LLMs.

It runs entirely in the user's browser, loads an in-memory catalog in milliseconds, collapses identical models across all providers to uncover instant cost savings, and turns complex token math into shareable permalinks.

---

## 3. Our Unfair Advantages & Unique Strong Sides

### 🏆 Strong Side 1: The Canonical Arbitrage Engine (The "Trivago for LLM Inference")
Instead of listing 2,000 messy, vendor-prefixed rows, AITariff normalizes models into **Canonical Entities** (`llama-3.3-70b-instruct`, `deepseek-v3`, `qwen-2.5-72b-instruct`).
- **Instant Spread Visibility:** View the lowest price, highest price, price spread percentage, and total number of hosts running the exact weights.
- **Workload-Aware Ranking:** Providers are ranked not by arbitrary sticker rates, but by your *actual total monthly bill* for your specific input, output, and cache profile.
- **Host Transparency:** Expand any canonical card to see latency numbers, supported context windows, datacenter regions, and direct links to provider consoles (zero affiliate redirection).

### 🧮 Strong Side 2: Compound Real-World Token Modeling
AITariff moves beyond naive `(input * rate + output * rate)` arithmetic with an interactive, high-fidelity modeling engine:
- **Prompt Cache Hit Slider (0–95%):** Applies exact vendor-specific cache-read discounts and cache-write rates (Anthropic, OpenAI, DeepSeek, Google, Bedrock).
- **Batch Processing Offload (0–100%):** Models cost reductions achieved by routing asynchronous jobs to 24h Batch APIs (50% flat discount).
- **Reasoning Token Multiplier:** Explicitly estimates the cost impact of internal chain-of-thought tokens for reasoning models (o1, o3-mini, DeepSeek-R1).
- **Workload Presets:** One-click presets for standard architectures:
  - *Chatbot:* 1,500 in / 400 out / 20% cache
  - *RAG / Agent:* 6,000 in / 800 out / 75% cache
  - *Code Generation:* 12,000 in / 1,200 out / 85% cache
  - *Document Extraction:* 30,000 in / 500 out / 40% cache

### 🔍 Strong Side 3: Auditable Formula Transparency ("Show Your Work")
No black boxes. In FinOps and enterprise procurement, engineers need to justify numbers to their CFO.
- **Formula Inspector Modal:** Click any calculated price to inspect the exact formula, variable substitution, and intermediate calculation breakdown.
- **Provenance Stamp:** Every single price row states its source, upstream commit SHA, last-verified date, and direct primary vendor documentation link.
- **Export to Markdown & CSV:** Generate clean, formatted comparison tables and mathematical rationales ready to paste directly into GitHub PRs, Linear tickets, or Notion design docs.

### 🔗 Strong Side 4: 100% Shareable URL Permalinks (State in the URL)
- Every slider adjustment, model selection, active filter, and sort preference is continuously serialized into clean query parameters.
- **Zero Server State:** Share `toolfab.github.io/aitariff?models=llama-3.3-70b,deepseek-v3&req=500k&in=3000&out=600&cache=0.7` in Slack, and your team lands on the exact same view, numbers, and ranking.

### 🛡️ Strong Side 5: Pure Client-Side Privacy & Independence
- **Static & Offline:** Hosted on GitHub Pages with SWR (Stale-While-Revalidate) caching in `IndexedDB`. Works offline after the first visit.
- **Zero Tracking:** No Google Analytics, no tracking pixels, no telemetry, no cookie banners.
- **Zero Commercial Bias:** Unbiased open-source tool. No paid model placements, no affiliate redirects, and no sponsored rankings.

---

## 4. Feature Matrix: Why AITariff Wins

| Feature / Capability | Typical Price Tables | Router Sites (OpenRouter) | Benchmark Portals (AA) | **AITariff** |
|---|---|---|---|---|
| **Same-Model Cross-Host Arbitrage** | ❌ Flat list | ❌ Separate variants | ⚠️ Provider table only | ✅ **Native Canonical Grouping** |
| **Prompt Cache Modeling** | ⚠️ Rare / Partial | ❌ Not modeled | ⚠️ Fixed benchmark only | ✅ **Dynamic Slider (Read/Write)** |
| **Batch API Offloading** | ❌ Ignored | ⚠️ Variant listing | ❌ Ignored | ✅ **Adjustable % Offload** |
| **Reasoning Token Modeling** | ❌ Ignored | ❌ Ignored | ⚠️ Fixed benchmark only | ✅ **Custom Thinking Multipliers** |
| **Combinable In-Memory Filters** | ❌ Search only | ⚠️ Basic | ✅ Heavy benchmark filters | ✅ **Instant Sub-50ms SWR Filter Suite** |
| **Formula Auditability** | ❌ Black box | ❌ Black box | ⚠️ Methodology doc | ✅ **Interactive Math Modal** |
| **Full URL State Sharing** | ⚠️ Inconsistent | ⚠️ Path compare only | ❌ No | ✅ **Full Parametric Permalinks** |
| **Export to FinOps PR / Markdown** | ❌ No | ❌ No | ❌ No | ✅ **One-Click Markdown & CSV** |
| **Privacy & Zero Tracking** | ❌ Trackers / Ads | ❌ Account funnels | ❌ Analytics / Tracking | ✅ **100% Client-Side, No Trackers** |

---

## 5. User Personas & Value Proposition

### 1. The AI Application Engineer
> *"I'm building an agent with a 10k system prompt that runs in a loop. I need to know whether DeepSeek V3 with prompt caching is cheaper than Llama 3.3 70B on Groq or Fireworks."*  
**AITariff Value:** Slide cache hit rate to 80%, pick the two models, and immediately see the monthly break-even point across all 15 hosts.

### 2. The Platform & FinOps Lead
> *"Our AI bill jumped from $4,000 to $25,000 this month. I need to find immediate cost optimizations and present an auditable migration plan to the VP of Engineering."*  
**AITariff Value:** Select current models, toggle batch processing for offline jobs, inspect the exact savings formula, export to Markdown, and paste the permalink directly into the FinOps review document.

### 3. The Technical Writer & Community Researcher
> *"I'm publishing a benchmark comparison on LLM inference costs and need accurate, verifiable, reproducible cost tables."*  
**AITariff Value:** Clean, permalinked views with clear data provenance, timestamps, and vendor source links that readers can reproduce on any browser.

---

## 6. Strategic Go-To-Market & Growth Loops

1. **GitHub README Badges & Dynamic Permalinks:**
   - Allow open-source agent and LLM frameworks (LangChain, LlamaIndex, LiteLLM, Open WebUI) to link directly to AITariff with pre-populated configurations (`[View Cost Breakdown on AITariff](https://toolfab.github.io/aitariff?...)`).
2. **Viral "Arbitrage of the Week" Reports:**
   - Publish short data-driven teardowns showing massive price spreads on trending models (e.g. *"Hosting DeepSeek-R1: Why you're overpaying by 420% across 14 cloud providers"*).
3. **Open Community Alias Registry:**
   - Host the canonical model mapping table on GitHub, inviting providers and developers to submit PRs to keep aliases and pricing overrides up to date.
4. **Zero-Friction Toolfab Ecosystem:**
   - Integrates seamlessly with Toolfab's developer utilities ethos: fast, zero bloat, keyboard-friendly, and respectful of developer privacy.

---

## 7. The Elevator Pitch (30 Seconds)

> "If you're deploying open-weight models like Llama 3.3 or DeepSeek, you're probably overpaying by up to 400% simply because inference pricing is fragmented across dozens of cloud providers. Existing price tables only show flat sticker prices and miss what really drives your bill: prompt caching, batch jobs, and reasoning tokens.
> 
> **AITariff** is a free, zero-tracking, open-source calculator that collapses identical models across all hosts into a single arbitrage view. Enter your token volumes, adjust your cache hit rate, and AITariff shows you the cheapest host for your exact workload with fully transparent, auditable math and shareable permalinks. No ads, no affiliate bias, no server backend—just instant, reproducible pricing clarity."
