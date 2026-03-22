import type { SearchResult } from "../../src/lib/types";
import type { SearchProvider } from "./search-provider";

interface BraveWebResult {
  title: string;
  url: string;
  description: string;
  extra_snippets?: string[];
}

interface BraveSearchResponse {
  web?: {
    results: BraveWebResult[];
  };
}

export class BraveSearchProvider implements SearchProvider {
  constructor(private apiKey: string) {}

  async search(query: string): Promise<SearchResult[]> {
    const url = new URL("https://api.search.brave.com/res/v1/web/search");
    url.searchParams.set("q", query);
    url.searchParams.set("count", "5");
    url.searchParams.set("text_decorations", "false");

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "X-Subscription-Token": this.apiKey,
      },
    });

    if (!response.ok) {
      console.error(`Brave search failed: ${response.status}`);
      return [];
    }

    const data = (await response.json()) as BraveSearchResponse;
    const results: SearchResult[] = [];

    for (const result of data.web?.results ?? []) {
      // Add main description as a result
      results.push({
        url: result.url,
        title: result.title,
        snippet: result.description,
      });

      // Add extra snippets as separate results with same URL
      for (const extra of result.extra_snippets ?? []) {
        results.push({
          url: result.url,
          title: result.title,
          snippet: extra,
        });
      }
    }

    return results;
  }
}
