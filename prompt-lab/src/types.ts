export type ModelId = "gpt-4o" | "gpt-4o-mini" | "gpt-3.5-turbo";

export interface Model {
  id: ModelId;
  label: string;
  color: string;
}

export const MODELS: Model[] = [
  { id: "gpt-4o", label: "GPT-4o", color: "#10b981" },
  { id: "gpt-4o-mini", label: "GPT-4o mini", color: "#6366f1" },
  { id: "gpt-3.5-turbo", label: "GPT-3.5 Turbo", color: "#f59e0b" },
];

export interface Pane {
  id: string;
  modelId: ModelId;
  response: string;
  loading: boolean;
  error: string | null;
  tokenCount: number;
  durationMs: number | null;
}

export interface PromptHistoryEntry {
  id: string;
  prompt: string;
  system: string;
  ts: number;
}
