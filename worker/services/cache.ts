import type { SearchResult } from "../../src/lib/types";

const TTL_SECONDS = 86400; // 24 hours

async function hashKey(query: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(query);
  const hash = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hash));
  return "search:" + hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export class SearchCache {
  constructor(private kv: KVNamespace) {}

  async get(query: string): Promise<SearchResult[] | null> {
    const key = await hashKey(query);
    const cached = await this.kv.get(key, "json");
    return cached as SearchResult[] | null;
  }

  async set(query: string, results: SearchResult[]): Promise<void> {
    const key = await hashKey(query);
    await this.kv.put(key, JSON.stringify(results), {
      expirationTtl: TTL_SECONDS,
    });
  }
}
