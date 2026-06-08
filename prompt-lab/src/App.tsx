import { useState, useEffect, useRef, useCallback } from "react";
import type { Pane, PromptHistoryEntry, ModelId } from "./types";
import { MODELS } from "./types";
import { streamCompletion } from "./lib/stream";
import { ResponsePane } from "./components/ResponsePane";
import { Settings } from "./components/Settings";

const HISTORY_KEY = "prompt-lab:history";
const API_KEY_KEY = "prompt-lab:apikey";
const SYSTEM_KEY = "prompt-lab:system";

function loadHistory(): PromptHistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveHistory(history: PromptHistoryEntry[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
}

function newPane(modelId: ModelId = "gpt-4o"): Pane {
  return {
    id: crypto.randomUUID(),
    modelId,
    response: "",
    loading: false,
    error: null,
    tokenCount: 0,
    durationMs: null,
  };
}

export default function App() {
  const [panes, setPanes] = useState<Pane[]>([
    newPane("gpt-4o"),
    newPane("gpt-4o-mini"),
  ]);
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<PromptHistoryEntry[]>(loadHistory);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(API_KEY_KEY) ?? ""
  );
  const [systemPrompt, setSystemPrompt] = useState(
    () => localStorage.getItem(SYSTEM_KEY) ?? ""
  );

  const abortRefs = useRef<Map<string, AbortController>>(new Map());
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const stopAll = useCallback(() => {
    abortRefs.current.forEach((ctrl) => ctrl.abort());
    abortRefs.current.clear();
    setPanes((prev) =>
      prev.map((p) => ({ ...p, loading: false }))
    );
  }, []);

  const runPrompt = useCallback(async () => {
    if (!prompt.trim()) return;
    if (!apiKey) {
      setShowSettings(true);
      return;
    }

    // Stop any in-flight streams
    stopAll();

    // Reset panes
    setPanes((prev) =>
      prev.map((p) => ({
        ...p,
        response: "",
        loading: true,
        error: null,
        tokenCount: 0,
        durationMs: null,
      }))
    );

    // Save to history
    const entry: PromptHistoryEntry = {
      id: crypto.randomUUID(),
      prompt,
      system: systemPrompt,
      ts: Date.now(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev];
      saveHistory(next);
      return next;
    });
    setHistoryIdx(-1);

    // Fire all streams in parallel
    panes.forEach((pane) => {
      const ctrl = new AbortController();
      abortRefs.current.set(pane.id, ctrl);

      streamCompletion(
        apiKey,
        pane.modelId,
        systemPrompt,
        prompt,
        (token) => {
          setPanes((prev) =>
            prev.map((p) =>
              p.id === pane.id
                ? { ...p, response: p.response + token }
                : p
            )
          );
        },
        ctrl.signal
      )
        .then(({ tokenCount, durationMs }) => {
          setPanes((prev) =>
            prev.map((p) =>
              p.id === pane.id
                ? { ...p, loading: false, tokenCount, durationMs }
                : p
            )
          );
        })
        .catch((err: Error) => {
          if (err.name === "AbortError") return;
          setPanes((prev) =>
            prev.map((p) =>
              p.id === pane.id
                ? { ...p, loading: false, error: err.message }
                : p
            )
          );
        })
        .finally(() => {
          abortRefs.current.delete(pane.id);
        });
    });
  }, [prompt, apiKey, systemPrompt, panes, stopAll]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key === ",") {
        e.preventDefault();
        setShowSettings(true);
        return;
      }

      if (e.key === "Escape") {
        stopAll();
        return;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [stopAll]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      runPrompt();
      return;
    }
    if (e.key === "ArrowUp" && !prompt) {
      e.preventDefault();
      const next = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(next);
      setPrompt(history[next]?.prompt ?? "");
      return;
    }
    if (e.key === "ArrowDown" && historyIdx >= 0) {
      e.preventDefault();
      const next = historyIdx - 1;
      setHistoryIdx(next);
      setPrompt(next < 0 ? "" : (history[next]?.prompt ?? ""));
      return;
    }
  };

  const addPane = () => {
    const usedModels = new Set(panes.map((p) => p.modelId));
    const nextModel =
      MODELS.find((m) => !usedModels.has(m.id))?.id ?? "gpt-4o";
    setPanes((prev) => [...prev, newPane(nextModel)]);
  };

  const removePane = (id: string) => {
    if (panes.length <= 1) return;
    abortRefs.current.get(id)?.abort();
    abortRefs.current.delete(id);
    setPanes((prev) => prev.filter((p) => p.id !== id));
  };

  const changePaneModel = (paneId: string, modelId: string) => {
    setPanes((prev) =>
      prev.map((p) =>
        p.id === paneId ? { ...p, modelId: modelId as ModelId } : p
      )
    );
  };

  const isLoading = panes.some((p) => p.loading);

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800 shrink-0">
        <span className="font-semibold text-sm tracking-tight">prompt-lab</span>
        <div className="flex-1" />
        <button
          onClick={addPane}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors border border-zinc-700 px-2 py-1 rounded"
        >
          + model
        </button>
        <button
          onClick={() => setShowSettings(true)}
          title="Settings (⌘,)"
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors border border-zinc-700 px-2 py-1 rounded"
        >
          Settings
        </button>
        {!apiKey && (
          <span className="text-xs text-amber-400">⚠ No API key</span>
        )}
      </div>

      {/* Pane area */}
      <div
        className="flex-1 overflow-hidden grid"
        style={{ gridTemplateColumns: `repeat(${panes.length}, minmax(0, 1fr))` }}
      >
        {panes.map((pane) => (
          <ResponsePane
            key={pane.id}
            pane={pane}
            onClose={() => removePane(pane.id)}
            onChangeModel={(modelId) => changePaneModel(pane.id, modelId)}
          />
        ))}
      </div>

      {/* Input bar */}
      <div className="border-t border-zinc-800 px-4 py-3 shrink-0">
        <div className="flex items-end gap-3">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a prompt and press Enter... (Shift+Enter for newline)"
            rows={1}
            className="flex-1 bg-zinc-900 text-zinc-200 text-sm px-3 py-2 rounded outline-none resize-none focus:ring-1 focus:ring-blue-500 placeholder-zinc-600"
            style={{ maxHeight: "8rem", overflowY: "auto" }}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = Math.min(el.scrollHeight, 128) + "px";
            }}
          />
          <button
            onClick={isLoading ? stopAll : runPrompt}
            className={`shrink-0 text-sm px-4 py-2 rounded transition-colors ${
              isLoading
                ? "bg-red-600 hover:bg-red-500 text-white"
                : "bg-blue-600 hover:bg-blue-500 text-white"
            }`}
          >
            {isLoading ? "Stop" : "Run"}
          </button>
        </div>
        <p className="text-xs text-zinc-600 mt-1.5">
          Enter to run · Shift+Enter for newline · ↑ for history · Esc to stop · ⌘, for settings
        </p>
      </div>

      {showSettings && (
        <Settings
          apiKey={apiKey}
          systemPrompt={systemPrompt}
          onSave={(key, sys) => {
            setApiKey(key);
            setSystemPrompt(sys);
            localStorage.setItem(API_KEY_KEY, key);
            localStorage.setItem(SYSTEM_KEY, sys);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
