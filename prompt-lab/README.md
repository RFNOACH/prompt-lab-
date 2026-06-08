# prompt-lab

Run the same prompt against multiple LLM models simultaneously. Side-by-side streaming responses, model diffs, zero fluff.

> Inspired by [gabrielpetersson/chat-llm](https://github.com/gabrielpetersson/chat-llm) — poweruser philosophy applied to model comparison.

## Features

- Parallel streaming responses from GPT-4o, GPT-4o-mini, GPT-3.5-turbo
- Side-by-side pane layout — add/remove models on the fly
- Prompt history stored locally (no server)
- API key saved in localStorage, never sent anywhere except OpenAI
- Keyboard-first

## Shortcuts

| Key | Action |
|-----|--------|
| `Enter` | Send prompt |
| `Shift+Enter` | Newline in prompt |
| `Cmd+,` | Open settings (API key) |
| `↑` | Load previous prompt |
| `Escape` | Stop all streams |

## Run

```bash
npm install
npm run dev
```

Enter your OpenAI API key in the settings panel (⌘,).

## Stack

- TypeScript
- React + Vite
- Tailwind CSS
- OpenAI API (streaming via `fetch` + ReadableStream — no SDK needed)
