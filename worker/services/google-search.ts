import type { SearchResult } from "../../src/lib/types";
import type { SearchProvider } from "./search-provider";

interface GoogleSearchItem {
  title: string;
  link: string;
  snippet: string;
  pagemap?: {
    metatags?: Array<{ "og:description"?: string }>;
  };
}

interface GoogleSearchResponse {
  items?: GoogleSearchItem[];
  searchInformation?: {
    totalResults: string;
  };
  error?: {
    code: number;
    message: string;
  };
}

export class GoogleSearchProvider implements SearchProvider {
  private kv: KVNamespace | null;

  constructor(
    private apiKey: string,
    private cx: string,
    kv?: KVNamespace
  ) {
    this.kv = kv ?? null;
  }

  async search(query: string): Promise<SearchResult[]> {
    const url = new URL("https://www.googleapis.com/customsearch/v1");
    url.searchParams.set("key", this.apiKey);
    url.searchParams.set("cx", this.cx);
    url.searchParams.set("q", query);
    url.searchParams.set("num", "10");

    const response = await fetch(url.toString());
    const data = (await response.json()) as GoogleSearchResponse;

    // Track usage in KV
    if (this.kv) {
      try {
        const today = new Date().toISOString().slice(0, 10);
        const key = `gquota:${today}`;
        const current = parseInt((await this.kv.get(key)) ?? "0", 10);
        await this.kv.put(key, String(current + 1), { expirationTtl: 86400 });
      } catch {}
    }

    if (!response.ok) {
      console.error(
        `Google search failed: ${response.status}`,
        data.error?.message
      );
      return [];
    }

    console.log(
      `[Google] query="${query.slice(0, 50)}..." → ${data.items?.length ?? 0} results`
    );

    const results: SearchResult[] = [];

    for (const item of data.items ?? []) {
      if (item.snippet) {
        results.push({
          url: item.link,
          title: item.title,
          snippet: item.snippet,
        });
      }

      const ogDesc = item.pagemap?.metatags?.[0]?.["og:description"];
      if (ogDesc && ogDesc !== item.snippet) {
        results.push({
          url: item.link,
          title: item.title,
          snippet: ogDesc,
        });
      }
    }

    return results;
  }
}
