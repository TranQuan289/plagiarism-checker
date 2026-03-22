import { useState } from "react";
import type { CheckResponse } from "../lib/types";
import { checkPlagiarism } from "../lib/api";

export function usePlagiarismCheck() {
  const [result, setResult] = useState<CheckResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function check(text: string, language: "vi" | "en" | "auto" = "auto") {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await checkPlagiarism({ text, language });
      setResult(response);
      window.dispatchEvent(new Event("plagiarism-check-done"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
  }

  return { result, loading, error, check, reset };
}
