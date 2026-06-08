import { MODELS } from "../types";
import type { Pane } from "../types";

interface Props {
  pane: Pane;
  onClose: () => void;
  onChangeModel: (modelId: string) => void;
}

export function ResponsePane({ pane, onClose, onChangeModel }: Props) {
  const model = MODELS.find((m) => m.id === pane.modelId)!;

  return (
    <div className="flex flex-col h-full border-r border-zinc-800 last:border-r-0 min-w-0">
      {/* Pane header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800 shrink-0">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: model.color }}
        />
        <select
          value={pane.modelId}
          onChange={(e) => onChangeModel(e.target.value)}
          className="bg-transparent text-zinc-300 text-sm outline-none flex-1 cursor-pointer"
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id} className="bg-zinc-900">
              {m.label}
            </option>
          ))}
        </select>

        {pane.durationMs != null && (
          <span className="text-xs text-zinc-600 shrink-0">
            {(pane.durationMs / 1000).toFixed(1)}s
          </span>
        )}

        <button
          onClick={onClose}
          className="text-zinc-600 hover:text-zinc-300 transition-colors text-sm shrink-0 ml-1"
          title="Remove pane"
        >
          ×
        </button>
      </div>

      {/* Response body */}
      <div className="flex-1 overflow-y-auto p-4">
        {pane.loading && !pane.response && (
          <div className="flex items-center gap-2 text-zinc-500 text-sm">
            <span className="animate-pulse">●</span>
            <span>Thinking...</span>
          </div>
        )}

        {pane.error && (
          <div className="text-red-400 text-sm bg-red-950/30 border border-red-900 rounded p-3">
            {pane.error}
          </div>
        )}

        {pane.response && (
          <pre className="text-zinc-200 text-sm font-mono whitespace-pre-wrap leading-relaxed">
            {pane.response}
            {pane.loading && (
              <span className="animate-pulse text-blue-400">▋</span>
            )}
          </pre>
        )}
      </div>

      {/* Footer stats */}
      {pane.tokenCount > 0 && (
        <div className="px-4 py-2 border-t border-zinc-800 text-xs text-zinc-600">
          ~{pane.tokenCount} tokens
        </div>
      )}
    </div>
  );
}
