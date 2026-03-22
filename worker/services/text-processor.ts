import { isVietnamese, isVietnameseAbbreviation } from "../utils/vietnamese";

export type Language = "vi" | "en" | "auto";

export function detectLanguage(text: string): "vi" | "en" {
  return isVietnamese(text) ? "vi" : "en";
}

export function preprocessText(text: string): string {
  // Unicode NFC normalization (important for Vietnamese)
  let normalized = text.normalize("NFC");
  // Strip HTML tags
  normalized = normalized.replace(/<[^>]*>/g, "");
  // Normalize whitespace
  normalized = normalized.replace(/\s+/g, " ").trim();
  return normalized;
}

interface SentenceInfo {
  text: string;
  startIndex: number;
  endIndex: number;
}

export function splitSentences(
  text: string,
  language: "vi" | "en"
): SentenceInfo[] {
  const sentences: SentenceInfo[] = [];
  // Match sentences ending with . ! ? or end of string
  const regex = /[^.!?]*[.!?]+|[^.!?]+$/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    let sentence = match[0].trim();
    if (!sentence) continue;

    // For Vietnamese, check if the period is part of an abbreviation
    if (language === "vi" && sentence.endsWith(".")) {
      const words = sentence.split(/\s+/);
      const lastWord = words[words.length - 1];
      if (isVietnameseAbbreviation(lastWord)) {
        // Look ahead and merge with next sentence
        const nextMatch = regex.exec(text);
        if (nextMatch) {
          sentence = sentence + " " + nextMatch[0].trim();
        }
      }
    }

    if (sentence.split(/\s+/).length < 3) continue; // Skip very short fragments

    const startIndex = match.index;
    const endIndex = startIndex + match[0].length;
    sentences.push({ text: sentence, startIndex, endIndex });
  }

  // Merge consecutive short sentences (< 8 words)
  const merged: SentenceInfo[] = [];
  for (let i = 0; i < sentences.length; i++) {
    const current = sentences[i];
    if (
      merged.length > 0 &&
      merged[merged.length - 1].text.split(/\s+/).length < 8 &&
      current.text.split(/\s+/).length < 8
    ) {
      const prev = merged[merged.length - 1];
      prev.text = prev.text + " " + current.text;
      prev.endIndex = current.endIndex;
    } else {
      merged.push({ ...current });
    }
  }

  return merged;
}

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}
