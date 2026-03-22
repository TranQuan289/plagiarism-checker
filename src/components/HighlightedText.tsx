import type { SentenceResult } from "../lib/types";

interface HighlightedTextProps {
  sentences: SentenceResult[];
  selectedIdx: number | null;
  onSelectSentence: (sentence: SentenceResult | null, idx: number | null) => void;
}

const statusColors = {
  unique: "bg-green-100 hover:bg-green-200 border-green-300",
  plagiarized: "bg-red-100 hover:bg-red-200 border-red-300",
  suspicious: "bg-yellow-100 hover:bg-yellow-200 border-yellow-300",
};

export function HighlightedText({
  sentences,
  selectedIdx,
  onSelectSentence,
}: HighlightedTextProps) {
  const handleClick = (idx: number, sentence: SentenceResult) => {
    if (selectedIdx === idx) {
      onSelectSentence(null, null);
    } else {
      onSelectSentence(sentence, idx);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Highlighted Text
      </h3>
      <div className="leading-relaxed text-gray-700">
        {sentences.map((sentence, idx) => (
          <span
            key={idx}
            onClick={() => handleClick(idx, sentence)}
            className={`cursor-pointer px-0.5 py-0.5 rounded border transition-colors ${statusColors[sentence.status]} ${selectedIdx === idx ? "ring-2 ring-blue-500 border-blue-400" : "border-transparent"}`}
          >
            {sentence.text}{" "}
          </span>
        ))}
      </div>

      <div className="mt-4 flex gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-green-100 border border-green-300" />
          Unique
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-yellow-100 border border-yellow-300" />
          Suspicious
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-red-100 border border-red-300" />
          Plagiarized
        </div>
      </div>
    </div>
  );
}
