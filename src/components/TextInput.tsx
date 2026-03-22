import { useState } from "react";

interface TextInputProps {
  onCheck: (text: string) => void;
  loading: boolean;
  onClear: () => void;
}

const MAX_CHARS = 5000;

export function TextInput({ onCheck, loading, onClear }: TextInputProps) {
  const [text, setText] = useState("");

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  const handleSubmit = () => {
    if (text.trim().length > 0) {
      onCheck(text);
    }
  };

  const handleClear = () => {
    setText("");
    onClear();
  };

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      setText(clipText.slice(0, MAX_CHARS));
    } catch {
      // Clipboard access denied
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-gray-800">
          Enter your text
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handlePaste}
            className="text-sm px-3 py-1.5 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Paste
          </button>
          {text && (
            <button
              onClick={handleClear}
              className="text-sm px-3 py-1.5 text-gray-600 hover:text-red-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
        placeholder="Paste or type your text here to check for plagiarism..."
        className="w-full h-64 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700 leading-relaxed"
        disabled={loading}
      />

      <div className="flex items-center justify-between mt-3">
        <div className="text-sm text-gray-500">
          {wordCount} words &middot; {text.length}/{MAX_CHARS} characters
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading || text.trim().length === 0}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Checking...
            </>
          ) : (
            "Check Plagiarism"
          )}
        </button>
      </div>
    </div>
  );
}
