interface ScoreGaugeProps {
  uniquePercent: number;
  plagiarizedPercent: number;
  suspiciousPercent: number;
  totalWords: number;
  searchInfo?: {
    googleQueries: number;
    ddgQueries: number;
  };
}

export function ScoreGauge({
  uniquePercent,
  plagiarizedPercent,
  suspiciousPercent,
  totalWords,
  searchInfo,
}: ScoreGaugeProps) {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const uniqueOffset = circumference * (1 - uniquePercent / 100);

  const gaugeColor =
    uniquePercent >= 80
      ? "#22c55e"
      : uniquePercent >= 50
        ? "#eab308"
        : "#ef4444";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
        Results
      </h3>

      <div className="flex flex-col items-center">
        {/* SVG Gauge */}
        <div className="relative w-40 h-40">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="12"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={gaugeColor}
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={uniqueOffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color: gaugeColor }}>
              {uniquePercent}%
            </span>
            <span className="text-xs text-gray-500">Unique</span>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 w-full space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-gray-600">Unique</span>
            </div>
            <span className="font-medium text-gray-800">{uniquePercent}%</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-gray-600">Plagiarized</span>
            </div>
            <span className="font-medium text-gray-800">
              {plagiarizedPercent}%
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="text-gray-600">Suspicious</span>
            </div>
            <span className="font-medium text-gray-800">
              {suspiciousPercent}%
            </span>
          </div>
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-sm">
            <span className="text-gray-500">Total words</span>
            <span className="font-medium text-gray-800">{totalWords}</span>
          </div>

          {/* Search info */}
          {searchInfo && (
            <div className="pt-2 border-t border-gray-100 space-y-1">
              <p className="text-xs text-gray-400 font-medium">Search engines used</p>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Google</span>
                <span className="text-gray-600">{searchInfo.googleQueries} queries</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">DuckDuckGo</span>
                <span className="text-gray-600">{searchInfo.ddgQueries} queries</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
