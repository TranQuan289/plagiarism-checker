import type {
  CheckResponse,
  SearchResult,
  SentenceResult,
} from "../../src/lib/types";
import {
  preprocessText,
  splitSentences,
  detectLanguage,
  countWords,
  type Language,
} from "./text-processor";
import { combinedScore, classifyScore } from "./similarity";
import { buildSearchQueries } from "../utils/query-builder";
import type { SearchProvider } from "./search-provider";
import { SearchCache } from "./cache";
import { fetchMultiplePages } from "./content-fetcher";

interface PlagiarismOptions {
  googleProvider: SearchProvider | null;
  ddgProvider: SearchProvider;
  cache: SearchCache | null;
  language: Language;
}

async function searchWithCache(
  query: string,
  provider: SearchProvider,
  cache: SearchCache | null
): Promise<SearchResult[]> {
  if (cache) {
    const cached = await cache.get(query);
    if (cached) return cached;
  }

  const results = await provider.search(query);

  if (cache && results.length > 0) {
    await cache.set(query, results);
  }

  return results;
}

async function batchExecute<T>(
  tasks: (() => Promise<T>)[],
  batchSize: number
): Promise<T[]> {
  const results: T[] = [];
  for (let i = 0; i < tasks.length; i += batchSize) {
    const batch = tasks.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map((fn) => fn()));
    results.push(...batchResults);
  }
  return results;
}

export async function checkPlagiarism(
  rawText: string,
  options: PlagiarismOptions
): Promise<CheckResponse> {
  const { googleProvider, ddgProvider, cache, language } = options;

  // Step 1: Preprocess
  const text = preprocessText(rawText);
  const lang = language === "auto" ? detectLanguage(text) : language;

  // Step 2: Split into sentences
  const sentenceInfos = splitSentences(text, lang);
  if (sentenceInfos.length === 0) {
    return {
      score: {
        uniquePercent: 100,
        plagiarizedPercent: 0,
        suspiciousPercent: 0,
      },
      totalWords: countWords(text),
      sentences: [],
    };
  }

  const sentenceTexts = sentenceInfos.map((s) => s.text);

  // Step 3: Build queries — broad (DDG) + exact (Google)
  const queries = buildSearchQueries(sentenceTexts, 10);

  const broadCount = queries.filter((q) => q.type === "broad").length;
  const exactCount = queries.filter((q) => q.type === "exact").length;
  console.log(
    `[Plagiarism] ${sentenceInfos.length} sentences → ${broadCount} DDG + ${exactCount} Google queries`
  );

  // Step 4: Execute searches — route to correct provider
  const allSearchResults: SearchResult[] = [];
  const queryResults = new Map<number, SearchResult[]>();

  const tasks = queries.map(({ query, sentenceIndices, type }) => async () => {
    // Broad → DuckDuckGo (free), Exact → Google (if available) or DDG
    const provider =
      type === "exact" && googleProvider ? googleProvider : ddgProvider;

    const results = await searchWithCache(query, provider, cache);
    allSearchResults.push(...results);

    for (const idx of sentenceIndices) {
      const existing = queryResults.get(idx) ?? [];
      existing.push(...results);
      queryResults.set(idx, existing);
    }
  });

  await batchExecute(tasks, 5);

  // Step 5: Fetch page content from top URLs
  const allUrls = allSearchResults.map((r) => r.url);
  const urlCounts = new Map<string, number>();
  for (const url of allUrls) {
    urlCounts.set(url, (urlCounts.get(url) ?? 0) + 1);
  }
  const topUrls = [...new Set(allUrls)]
    .sort((a, b) => (urlCounts.get(b) ?? 0) - (urlCounts.get(a) ?? 0))
    .slice(0, 5);

  console.log(`[Plagiarism] Fetching ${topUrls.length} pages`);

  const fetchedParagraphs = await fetchMultiplePages(topUrls);

  console.log(`[Plagiarism] Fetched ${fetchedParagraphs.length} paragraphs`);

  // Step 6: Compare each sentence
  const sentenceResults: SentenceResult[] = sentenceInfos.map((info, idx) => {
    const searchSnippets = queryResults.get(idx) ?? [];

    let bestSimilarity = 0;
    const sources: SentenceResult["sources"] = [];

    const candidates: { url: string; title: string; text: string }[] = [];

    const seenSnippets = new Set<string>();
    for (const s of searchSnippets) {
      if (!s.snippet) continue;
      const key = s.url + "|" + s.snippet.slice(0, 50);
      if (seenSnippets.has(key)) continue;
      seenSnippets.add(key);
      candidates.push({ url: s.url, title: s.title, text: s.snippet });
    }

    for (const p of fetchedParagraphs) {
      candidates.push({ url: p.url, title: p.url, text: p.text });
    }

    for (const candidate of candidates) {
      const score = combinedScore(info.text, candidate.text);

      if (score > 0.25) {
        const existingIdx = sources.findIndex((s) => s.url === candidate.url);
        if (existingIdx >= 0) {
          if (score > sources[existingIdx].similarity) {
            sources[existingIdx] = {
              url: candidate.url,
              title: candidate.title,
              snippet:
                candidate.text.length > 200
                  ? candidate.text.slice(0, 200) + "..."
                  : candidate.text,
              similarity: Math.round(score * 100) / 100,
            };
          }
        } else {
          sources.push({
            url: candidate.url,
            title: candidate.title,
            snippet:
              candidate.text.length > 200
                ? candidate.text.slice(0, 200) + "..."
                : candidate.text,
            similarity: Math.round(score * 100) / 100,
          });
        }
      }

      if (score > bestSimilarity) {
        bestSimilarity = score;
      }
    }

    sources.sort((a, b) => b.similarity - a.similarity);

    return {
      text: info.text,
      startIndex: info.startIndex,
      endIndex: info.endIndex,
      status: classifyScore(bestSimilarity),
      similarity: Math.round(bestSimilarity * 100) / 100,
      sources: sources.slice(0, 5),
    };
  });

  // Step 7: Calculate overall score
  const totalWords = countWords(text);
  let plagiarizedWords = 0;
  let suspiciousWords = 0;

  for (const result of sentenceResults) {
    const wc = countWords(result.text);
    if (result.status === "plagiarized") plagiarizedWords += wc;
    else if (result.status === "suspicious") suspiciousWords += wc;
  }

  const uniqueWords = totalWords - plagiarizedWords - suspiciousWords;

  return {
    score: {
      uniquePercent: Math.round((uniqueWords / totalWords) * 1000) / 10,
      plagiarizedPercent:
        Math.round((plagiarizedWords / totalWords) * 1000) / 10,
      suspiciousPercent:
        Math.round((suspiciousWords / totalWords) * 1000) / 10,
    },
    totalWords,
    sentences: sentenceResults,
    searchInfo: {
      googleQueries: exactCount,
      ddgQueries: broadCount,
    },
  };
}
