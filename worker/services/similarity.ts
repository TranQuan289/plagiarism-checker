// Minimal stop words — only truly meaningless words that cause false matches
const STOP_WORDS = new Set([
  // Vietnamese — only particles/conjunctions
  "và", "của", "là", "với", "các", "này", "trong", "những",
  "để", "từ", "về", "như", "hay", "hoặc", "thì", "mà", "vì",
  "nên", "nhưng", "nếu", "vào", "ra", "theo", "bởi", "tại",
  "còn", "do", "cùng",
  // English — only articles/prepositions
  "the", "a", "an", "is", "are", "was", "were", "be", "been",
  "to", "of", "in", "for", "on", "with", "at", "by", "from",
  "as", "into", "and", "but", "or", "not", "so",
  "it", "its", "the",
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getAllWords(text: string): string[] {
  return normalizeText(text).split(" ").filter((w) => w.length > 0);
}

/** Get content words only (no stop words) — used for meaningful comparison */
function getContentWords(text: string): string[] {
  return getAllWords(text).filter((w) => !STOP_WORDS.has(w) && w.length > 1);
}

function getNgrams(words: string[], n: number): Set<string> {
  const ngrams = new Set<string>();
  for (let i = 0; i <= words.length - n; i++) {
    ngrams.add(words.slice(i, i + n).join(" "));
  }
  return ngrams;
}

/** Content word overlap — only counts meaningful words */
function contentWordOverlap(a: string, b: string): number {
  const wordsA = getContentWords(a);
  const wordsB = new Set(getContentWords(b));

  if (wordsA.length === 0) return 0;

  let matches = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) matches++;
  }

  return matches / wordsA.length;
}

/** Dice coefficient using content-word bigrams */
function diceCoefficient(a: string, b: string): number {
  const wordsA = getContentWords(a);
  const wordsB = getContentWords(b);
  const bigramsA = getNgrams(wordsA, 2);
  const bigramsB = getNgrams(wordsB, 2);

  if (bigramsA.size === 0 && bigramsB.size === 0) return 1;
  if (bigramsA.size === 0 || bigramsB.size === 0) return 0;

  let intersection = 0;
  for (const bg of bigramsA) {
    if (bigramsB.has(bg)) intersection++;
  }

  return (2 * intersection) / (bigramsA.size + bigramsB.size);
}

/** Jaccard similarity using content-word trigrams */
function jaccardTrigram(a: string, b: string): number {
  const wordsA = getContentWords(a);
  const wordsB = getContentWords(b);
  const triA = getNgrams(wordsA, 3);
  const triB = getNgrams(wordsB, 3);

  if (triA.size === 0 && triB.size === 0) return 1;
  if (triA.size === 0 || triB.size === 0) return 0;

  let intersection = 0;
  for (const tri of triA) {
    if (triB.has(tri)) intersection++;
  }

  const union = triA.size + triB.size - intersection;
  return intersection / union;
}

/** LCS ratio using ALL words (stop words kept for sequence matching) */
function lcsRatio(a: string, b: string): number {
  const wordsA = getAllWords(a);
  const wordsB = getAllWords(b);

  if (wordsA.length === 0 || wordsB.length === 0) return 0;

  const a2 = wordsA.slice(0, 80);
  const b2 = wordsB.slice(0, 80);
  const m = a2.length;
  const n = b2.length;

  let prev = new Array(n + 1).fill(0);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a2[i - 1] === b2[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    [prev, curr] = [curr, prev];
    curr.fill(0);
  }

  const lcsLength = prev[n];
  return lcsLength / Math.min(m, n);
}

/**
 * Containment check using ALL words.
 * Requires at least 4 consecutive words to count as a match.
 */
function containmentScore(sentence: string, snippet: string): number {
  const wordsA = getAllWords(sentence);
  const wordsB = getAllWords(snippet);

  if (wordsA.length === 0) return 0;

  const bText = " " + wordsB.join(" ") + " ";
  let maxConsecutive = 0;

  for (let start = 0; start < wordsA.length; start++) {
    for (let end = start + 2; end <= wordsA.length; end++) {
      const phrase = " " + wordsA.slice(start, end).join(" ") + " ";
      if (bText.includes(phrase)) {
        const len = end - start;
        if (len > maxConsecutive) maxConsecutive = len;
      } else {
        break;
      }
    }
  }

  // Require at least 3 consecutive words to be meaningful
  if (maxConsecutive < 3) return 0;

  return maxConsecutive / wordsA.length;
}

/**
 * Combined similarity score.
 * Uses content words (no stop words) for overlap/dice/jaccard,
 * and all words for containment/LCS (sequence matters).
 */
export function combinedScore(sentence: string, snippet: string): number {
  // Step 1: Check content word overlap (meaningful words only)
  const overlap = contentWordOverlap(sentence, snippet);

  // If less than 20% of content words match, it's definitely not plagiarism
  if (overlap < 0.2) return 0;

  // Step 2: Check containment (exact consecutive match, all words)
  const containment = containmentScore(sentence, snippet);

  // Step 3: N-gram similarity using content words
  const dice = diceCoefficient(sentence, snippet);
  const jaccard = jaccardTrigram(sentence, snippet);

  // Step 4: LCS only if other signals are positive
  let lcs = 0;
  if (dice > 0.25 || containment > 0.3) {
    lcs = lcsRatio(sentence, snippet);
  }

  // Take the best signal
  const score = Math.max(
    containment,
    lcs * 0.9,          // Slight discount: LCS can overfit on common sequences
    dice * 0.7 + jaccard * 0.3,
  );

  // Penalize if content word overlap is very low
  if (overlap < 0.25) {
    return score * overlap * 2;
  }

  return score;
}

export type SentenceStatus = "unique" | "plagiarized" | "suspicious";

export function classifyScore(similarity: number): SentenceStatus {
  if (similarity >= 0.55) return "plagiarized";
  if (similarity >= 0.3) return "suspicious";
  return "unique";
}
