import { Hono } from "hono";
import type { CheckRequest } from "../../src/lib/types";
import { checkPlagiarism } from "../services/plagiarism";
import { GoogleSearchProvider } from "../services/google-search";
import { DuckDuckGoSearchProvider } from "../services/duckduckgo-search";
import { SearchCache } from "../services/cache";

type Bindings = {
  GOOGLE_API_KEY: string;
  GOOGLE_CX: string;
  CACHE: KVNamespace;
};

const app = new Hono<{ Bindings: Bindings }>();

app.post("/", async (c) => {
  const body = await c.req.json<CheckRequest>();

  if (!body.text || typeof body.text !== "string") {
    return c.json({ error: "Text is required." }, 400);
  }

  if (body.text.length > 5000) {
    return c.json({ error: "Text must be under 5000 characters." }, 400);
  }

  // Google for exact queries only, DDG for broad queries (free)
  const googleProvider =
    c.env.GOOGLE_API_KEY && c.env.GOOGLE_CX
      ? new GoogleSearchProvider(c.env.GOOGLE_API_KEY, c.env.GOOGLE_CX, c.env.CACHE)
      : null;

  const ddgProvider = new DuckDuckGoSearchProvider();

  let cache: SearchCache | null = null;
  try {
    if (c.env.CACHE) {
      cache = new SearchCache(c.env.CACHE);
    }
  } catch {
    // KV not available
  }

  const result = await checkPlagiarism(body.text, {
    googleProvider,
    ddgProvider,
    cache,
    language: body.language ?? "auto",
  });

  return c.json(result);
});

export default app;
