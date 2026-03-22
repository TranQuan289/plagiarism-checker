export interface CheckRequest {
  text: string;
  language?: "vi" | "en" | "auto";
}

export interface Source {
  url: string;
  title: string;
  snippet: string;
  similarity: number;
}

export interface SentenceResult {
  text: string;
  startIndex: number;
  endIndex: number;
  status: "unique" | "plagiarized" | "suspicious";
  similarity: number;
  sources: Source[];
}

export interface CheckResponse {
  score: {
    uniquePercent: number;
    plagiarizedPercent: number;
    suspiciousPercent: number;
  };
  totalWords: number;
  sentences: SentenceResult[];
  searchInfo: {
    googleQueries: number;
    ddgQueries: number;
  };
}

export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
}

export interface QuotaResponse {
  used: number;
  limit: number;
  remaining: number;
}
