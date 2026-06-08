import { useState } from "react";

interface Props {
  apiKey: string;
  systemPrompt: string;
  onSave: (apiKey: string, systemPrompt: string) => void;
  onClose: () => void;
}

export function Settings({ apiKey, systemPrompt, onSave, onClose }: Props) {
  const [key, setKey] = useState(apiKey);
  const [system, setSystem] = useState(systemPrompt);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <div className="relative bg-zinc-900 border border-zinc-700 rounded-lg w-full max-w-md p-6 shadow-2xl">
        <h2 className="text-zinc-100 font-semibold mb-4">Settings</h2>

        <label className="block mb-4">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            OpenAI API Key
          </span>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="sk-..."
            className="mt-1 w-full bg-zinc-800 text-zinc-200 text-sm px-3 py-2 rounded outline-none focus:ring-1 focus:ring-blue-500 font-mono"
          />
          <p className="text-xs text-zinc-600 mt-1">
            Stored in localStorage. Never sent anywhere except OpenAI.
          </p>
        </label>

        <label className="block mb-6">
          <span className="text-xs text-zinc-500 uppercase tracking-wider">
            System Prompt (optional)
          </span>
          <textarea
            value={system}
            onChange={(e) => setSystem(e.target.value)}
            rows={3}
            placeholder="You are a helpful assistant..."
            className="mt-1 w-full bg-zinc-800 text-zinc-200 text-sm px-3 py-2 rounded outline-none focus:ring-1 focus:ring-blue-500 resize-none"
          />
        </label>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            onClick={() => { onSave(key, system); onClose(); }}
            className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
