import "server-only";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export interface CallAIOptions {
  maxTokens?: number;
  temperature?: number;
  responseFormat?: Record<string, unknown> | null;
  timeoutMs?: number;
}

export interface CallAIResult {
  text: string;
  model: string;
}

/**
 * The single function every AI call in the app must go through. Talks
 * directly to the OpenAI-compatible chat completions endpoint (NVIDIA NIM)
 * over fetch, trying AI_MODEL_PRIMARY then the fallbacks in order until one
 * returns text - throws only if every model in the list fails.
 */
export async function callAI(
  messages: ChatMessage[],
  { maxTokens = 300, temperature = 0.5, responseFormat = null, timeoutMs = 45000 }: CallAIOptions = {},
): Promise<CallAIResult> {
  const baseUrl = process.env.AI_BASE_URL;
  const apiKey = process.env.AI_API_KEY;
  const models = [process.env.AI_MODEL_PRIMARY, process.env.AI_MODEL_FALLBACK_1, process.env.AI_MODEL_FALLBACK_2].filter(
    (m): m is string => Boolean(m),
  );

  const errors: string[] = [];
  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const body: Record<string, unknown> = { model, messages, temperature, max_tokens: maxTokens, stream: false };
      if (responseFormat) body.response_format = responseFormat;
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        let msg = `${model}: HTTP ${res.status}`;
        try {
          const errData = await res.json();
          if (errData.error?.message) msg += ` - ${errData.error.message}`;
        } catch {}
        errors.push(msg);
        continue;
      }
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return { text, model };
      errors.push(`${model}: Returned empty response`);
    } catch (e) {
      clearTimeout(timer);
      const isTimeout = e instanceof Error && (e.name === "AbortError" || e.message.includes("aborted"));
      errors.push(`${model}: ${isTimeout ? `Request timed out after ${timeoutMs}ms` : (e instanceof Error ? e.message : String(e))}`);
    }
  }
  throw new Error(`All AI models failed:\n- ${errors.join("\n- ")}`);
}

/** Strips ```json ... ``` / ``` ... ``` fences some models wrap JSON in despite being told not to, then parses. */
export function extractJSON(text: string): unknown | null {
  if (!text) return null;
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/```$/, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}
