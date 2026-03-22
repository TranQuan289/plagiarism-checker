import { Layout } from "./components/Layout";
import { TextInput } from "./components/TextInput";
import { ResultsPanel } from "./components/ResultsPanel";
import { usePlagiarismCheck } from "./hooks/usePlagiarismCheck";

export default function App() {
  const { result, loading, error, check, reset } = usePlagiarismCheck();

  return (
    <Layout>
      <div className="space-y-6">
        <TextInput onCheck={check} loading={loading} onClear={reset} />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {result && <ResultsPanel result={result} />}
      </div>
    </Layout>
  );
}
