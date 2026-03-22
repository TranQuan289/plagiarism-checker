/**
 * Build search queries split into two types:
 * - broad (unquoted) → sent to DuckDuckGo (free, unlimited)
 * - exact (quoted) → sent to Google (limited, accurate)
 * This halves Google API usage.
 */

function cleanText(text: string): string {
  return text
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getShortPhrase(sentence: string): string | null {
  const words = cleanText(sentence).split(" ").filter((w) => w.length > 1);
  if (words.length < 4) return null;
  const len = Math.min(5, words.length);
  return words.slice(0, len).join(" ");
}

export interface SearchQuery {
  query: string;
  sentenceIndices: number[];
  type: "broad" | "exact";
}

export function buildSearchQueries(
  sentences: string[],
  maxExactQueries: number = 10
): SearchQuery[] {
  const queries: SearchQuery[] = [];
  const seen = new Set<string>();
  let exactCount = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const words = sentence.split(/\s+/).filter((w) => w.length > 0);
    if (words.length < 4) continue;

    const indices = [i];
    if (i > 0) indices.push(i - 1);
    if (i < sentences.length - 1) indices.push(i + 1);

    // Broad query → DuckDuckGo (free, no limit)
    const broadPhrase = cleanText(sentence)
      .split(" ")
      .filter((w) => w.length > 1)
      .slice(0, 15)
      .join(" ");

    if (broadPhrase && !seen.has(broadPhrase)) {
      seen.add(broadPhrase);
      queries.push({ query: broadPhrase, sentenceIndices: indices, type: "broad" });
    }

    // Exact quoted query → Google (limited, accurate)
    if (exactCount < maxExactQueries) {
      const shortPhrase = getShortPhrase(sentence);
      if (shortPhrase && !seen.has(shortPhrase)) {
        seen.add(shortPhrase);
        queries.push({
          query: `"${shortPhrase}"`,
          sentenceIndices: indices,
          type: "exact",
        });
        exactCount++;
      }
    }
  }

  return queries;
}
