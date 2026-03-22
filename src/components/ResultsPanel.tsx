import { useState, useEffect } from "react";
import type { CheckResponse, SentenceResult } from "../lib/types";
import { ScoreGauge } from "./ScoreGauge";
import { HighlightedText } from "./HighlightedText";
import { SourcesList } from "./SourcesList";

interface ResultsPanelProps {
  result: CheckResponse;
}

export function ResultsPanel({ result }: ResultsPanelProps) {
  const [selectedSentence, setSelectedSentence] =
    useState<SentenceResult | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  // Auto-select the first plagiarized or suspicious sentence
  useEffect(() => {
    const firstFlagged = result.sentences.findIndex(
      (s) => s.status === "plagiarized" || s.status === "suspicious"
    );
    if (firstFlagged >= 0) {
      setSelectedSentence(result.sentences[firstFlagged]);
      setSelectedIdx(firstFlagged);
    } else {
      setSelectedSentence(null);
      setSelectedIdx(null);
    }
  }, [result]);

  const handleSelect = (sentence: SentenceResult | null, idx: number | null) => {
    setSelectedSentence(sentence);
    setSelectedIdx(idx);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <HighlightedText
            sentences={result.sentences}
            selectedIdx={selectedIdx}
            onSelectSentence={handleSelect}
          />
        </div>
        <div>
          <ScoreGauge
            uniquePercent={result.score.uniquePercent}
            plagiarizedPercent={result.score.plagiarizedPercent}
            suspiciousPercent={result.score.suspiciousPercent}
            totalWords={result.totalWords}
            searchInfo={result.searchInfo}
          />
        </div>
      </div>

      <SourcesList sentence={selectedSentence} />
    </div>
  );
}
