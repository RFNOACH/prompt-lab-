/**
 * Stream a completion from the OpenAI API.
 * Uses native fetch + ReadableStream — no SDK required.
 */
export async function streamCompletion(
  apiKey: string,
  model: string,
  system: string,
  prompt: string,
  onToken: (token: string) => void,
  signal: AbortSignal
): Promise<{ tokenCount: number; durationMs: number }> {
  const start = Date.now();

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal,
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${err}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let tokenCount = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n").filter((l) => l.trim());

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6);
      if (data === "[DONE]") break;

      try {
        const json = JSON.parse(data);
        const token: string = json.choices?.[0]?.delta?.content ?? "";
        if (token) {
          onToken(token);
          tokenCount += 1;
        }
      } catch {
        // ignore parse errors mid-stream
      }
    }
  }

  return { tokenCount, durationMs: Date.now() - start };
}
