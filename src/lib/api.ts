import type { CheckRequest, CheckResponse, QuotaResponse } from "./types";

export async function checkPlagiarism(
  request: CheckRequest
): Promise<CheckResponse> {
  const response = await fetch("/api/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      (error as { error?: string }).error ?? `Request failed: ${response.status}`
    );
  }

  return response.json() as Promise<CheckResponse>;
}

export async function fetchQuota(): Promise<QuotaResponse> {
  const response = await fetch("/api/quota");
  if (!response.ok) return { used: 0, limit: 100, remaining: 100 };
  return response.json() as Promise<QuotaResponse>;
}
