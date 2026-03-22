/**
 * Fetches page content — simple, robust approach.
 * Strip ALL HTML → plain text → overlapping word chunks.
 */

function htmlToText(html: string): string {
  let text = html;
  // Remove script and style blocks
  text = text.replace(/<script[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  // Decode SPA data formats
  text = text.replace(/\\&q;/g, '"');
  text = text.replace(/&q;/g, '"');
  text = text.replace(/&s;/g, "'");
  // Strip HTML tags
  text = text.replace(/<[^>]*>/g, " ");
  // Decode entities
  text = text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&[#\w]+;/g, " ")
    .replace(/\\n/g, " ")
    .replace(/\\"/g, '"');
  // Normalize
  text = text.replace(/\s+/g, " ").trim();
  return text;
}

export interface FetchedParagraph {
  url: string;
  text: string;
}

export async function fetchPageParagraphs(
  url: string
): Promise<FetchedParagraph[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
        Accept: "text/html",
      },
      signal: controller.signal,
      redirect: "follow",
    });

    clearTimeout(timeout);

    if (!response.ok) return [];

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) return [];

    const html = await response.text();
    const fullText = htmlToText(html);

    if (fullText.length < 100) return [];

    const words = fullText.split(" ").filter((w) => w.length > 0);
    const chunks: FetchedParagraph[] = [];

    // Large chunks with heavy overlap to avoid cutting sentences
    // 250-word chunks, step 60 (190 words overlap), max 20 chunks
    const chunkSize = 250;
    const step = 60;

    for (let i = 0; i < words.length && chunks.length < 20; i += step) {
      const chunk = words.slice(i, i + chunkSize).join(" ");
      if (chunk.split(" ").length >= 20) {
        chunks.push({ url, text: chunk });
      }
    }

    console.log(
      `[Fetcher] ${url.slice(0, 50)}... → ${words.length} words, ${chunks.length} chunks`
    );

    return chunks;
  } catch (e) {
    console.error(`[Fetcher] Failed: ${url.slice(0, 50)}`, e);
    return [];
  }
}

export async function fetchMultiplePages(
  urls: string[],
  maxPages: number = 3
): Promise<FetchedParagraph[]> {
  const uniqueUrls = [...new Set(urls)].slice(0, maxPages);
  const results = await Promise.all(uniqueUrls.map(fetchPageParagraphs));
  return results.flat();
}
