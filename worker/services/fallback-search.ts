import type { SearchResult } from "../../src/lib/types";
import type { SearchProvider } from "./search-provider";

/**
 * Tries the primary provider first.
 * If it returns no results, falls back to the secondary provider.
 */
export class FallbackSearchProvider implements SearchProvider {
  constructor(
    private primary: SearchProvider,
    private fallback: SearchProvider
  ) {}

  async search(query: string): Promise<SearchResult[]> {
    try {
      const results = await this.primary.search(query);
      if (results.length > 0) return results;
    } catch (err) {
      console.warn("[FallbackSearch] Primary failed, using fallback:", err);
    }

    return this.fallback.search(query);
  }
}
