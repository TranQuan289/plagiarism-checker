import type { SearchResult } from "../../src/lib/types";

export interface SearchProvider {
  search(query: string): Promise<SearchResult[]>;
}
