import type { SearchResult } from "../../src/lib/types";
import type { SearchProvider } from "./search-provider";

export class DuckDuckGoSearchProvider implements SearchProvider {
  async search(query: string): Promise<SearchResult[]> {
    const response = await fetch("https://html.duckduckgo.com/html/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (compatible; PlagiarismChecker/1.0)",
      },
      body: `q=${encodeURIComponent(query)}`,
    });

    if (!response.ok) {
      console.error(`DuckDuckGo search failed: ${response.status}`);
      return [];
    }

    const html = await response.text();
    return this.parseResults(html);
  }

  private parseResults(html: string): SearchResult[] {
    const results: SearchResult[] = [];

    // Parse result blocks from DuckDuckGo HTML
    const resultRegex =
      /<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    const snippetRegex =
      /<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi;

    const links = [...html.matchAll(resultRegex)];
    const snippets = [...html.matchAll(snippetRegex)];

    for (let i = 0; i < Math.min(links.length, 5); i++) {
      const url = this.extractUrl(links[i][1]);
      const title = this.stripHtml(links[i][2]);
      const snippet = i < snippets.length ? this.stripHtml(snippets[i][1]) : "";

      if (url && title) {
        results.push({ url, title, snippet });
      }
    }

    return results;
  }

  private extractUrl(ddgUrl: string): string {
    // DuckDuckGo wraps URLs in a redirect
    const match = ddgUrl.match(/uddg=([^&]*)/);
    if (match) return decodeURIComponent(match[1]);
    return ddgUrl;
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, "").replace(/&[^;]+;/g, " ").trim();
  }
}
