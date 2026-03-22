import { useEffect, useState } from "react";
import { fetchQuota } from "../lib/api";

export function CreditBadge() {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(100);

  const loadQuota = async () => {
    try {
      const data = await fetchQuota();
      setRemaining(data.remaining);
      setLimit(data.limit);
    } catch {}
  };

  useEffect(() => {
    loadQuota();
  }, []);

  // Listen for check completions to refresh quota
  useEffect(() => {
    const handler = () => loadQuota();
    window.addEventListener("plagiarism-check-done", handler);
    return () => window.removeEventListener("plagiarism-check-done", handler);
  }, []);

  return (
    <div className="flex flex-col items-center gap-1" style={{ paddingBottom: 10 }}>
      {remaining !== null && (
        <span className={`text-xs ${remaining <= 10 ? "text-red-400" : "text-gray-400"}`}>
          {remaining}/{limit} Google queries remaining today
        </span>
      )}
      <div
        className="group select-none cursor-default"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          height: 20,
          lineHeight: "20px",
        }}
      >
        <span className="text-gray-400 group-hover:text-gray-900 text-xs sm:text-sm transition-colors duration-300">
          with
        </span>
        <svg
          className="text-blue-500"
          style={{
            width: 12,
            height: 12,
            display: "inline-block",
            verticalAlign: "middle",
            flexShrink: 0,
          }}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span className="text-gray-400 group-hover:text-gray-900 text-xs sm:text-sm transition-colors duration-300">
          by
        </span>
        <span
          className="text-gray-600 group-hover:text-gray-900 text-xs sm:text-sm font-bold transition-colors duration-300"
          style={{ fontFamily: "Nunito, sans-serif" }}
        >
          Trần Quân
        </span>
      </div>
    </div>
  );
}
