# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Plagiarism checker web app — check text for plagiarism by searching the web and comparing similarity. Similar to SmallSEOTools. Deploys on Cloudflare Workers.

Live: https://plagiarismchecker289.anhquan28092001.workers.dev

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **Backend**: Hono on Cloudflare Workers
- **Search**: Google Custom Search API (primary), DuckDuckGo HTML scraping (fallback)
- **Deep comparison**: Fetches top URLs and extracts paragraphs for sentence-level similarity matching
- **Cache**: Cloudflare KV (namespace ID: `5b5ea5f624bc4a13b7a785e7cf59c762`)
- **Build**: Vite with `@cloudflare/vite-plugin`

## Commands

```bash
npm run dev       # Local dev server (Vite + Workers runtime)
npm run build     # Production build (vite build)
npm run preview   # Preview production build locally

# Deploy to Cloudflare
rm -rf dist && npx vite build && npx wrangler deploy --config dist/plagiarismchecker289/wrangler.json
```

## Architecture

- `src/` — React frontend (components, hooks, lib)
- `worker/` — Cloudflare Worker backend (Hono)
  - `worker/index.ts` — Hono app entry point, routes
  - `worker/services/plagiarism.ts` — Orchestration: text → sentences → search → fetch pages → compare → score
  - `worker/services/similarity.ts` — Dice, Jaccard, LCS, containment, word overlap algorithms (pure TS)
  - `worker/services/google-search.ts` — Google Custom Search API
  - `worker/services/duckduckgo-search.ts` — DuckDuckGo HTML scraping fallback
  - `worker/services/fallback-search.ts` — Auto-fallback: Google → DuckDuckGo
  - `worker/services/content-fetcher.ts` — Fetches page HTML, extracts paragraphs (strips nav/header/footer)
  - `worker/services/text-processor.ts` — Text normalization, sentence splitting (Vietnamese-aware)
  - `worker/utils/query-builder.ts` — Builds search queries (unquoted broad + quoted exact)

API: `POST /api/check` — accepts `{ text, language? }`, returns scored sentences with sources.

## Config

- `wrangler.jsonc` — Cloudflare Workers config (name: `plagiarismchecker289`)
- `.dev.vars` — Local secrets (`GOOGLE_API_KEY`, `GOOGLE_CX`), not committed
- Production secrets set via `wrangler secret put`

## Plagiarism Detection Pipeline

1. Preprocess text (NFC normalize, strip HTML)
2. Split into sentences (Vietnamese abbreviation-aware)
3. Build search queries: unquoted (broad) + quoted 4-5 word phrases (exact)
4. Search via Google Custom Search API (fallback: DuckDuckGo)
5. Fetch top 5 result pages → extract paragraphs (skip nav/menu/footer)
6. Compare each sentence against snippets + page paragraphs using max(containment, LCS, Dice+Jaccard, wordOverlap)
7. Classify: ≥0.6 = plagiarized, ≥0.35 = suspicious, <0.35 = unique
8. Calculate overall % based on word counts
