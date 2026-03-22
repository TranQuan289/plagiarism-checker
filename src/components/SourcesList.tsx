import type { SentenceResult } from "../lib/types";

interface SourcesListProps {
  sentence: SentenceResult | null;
}

export function SourcesList({ sentence }: SourcesListProps) {
  if (!sentence || sentence.sources.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Sources</h3>
        <p className="text-sm text-gray-500">
          {sentence
            ? "No matching sources found for this sentence."
            : "Click on a highlighted sentence to see matching sources."}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-1">Sources</h3>
      <p className="text-sm text-gray-500 mb-4">
        Similarity: {Math.round(sentence.similarity * 100)}%
      </p>

      <div className="space-y-3">
        {sentence.sources.map((source, idx) => (
          <div
            key={idx}
            className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition"
          >
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-blue-600 hover:underline line-clamp-1"
            >
              {source.title}
            </a>
            <p className="text-xs text-gray-400 mt-0.5 truncate">
              {source.url}
            </p>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {source.snippet}
            </p>
            <span className="text-xs text-gray-400 mt-1 inline-block">
              {Math.round(source.similarity * 100)}% match
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
