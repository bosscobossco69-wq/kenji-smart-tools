// Parse OpenAI-compatible SSE without exposing reasoning or incomplete replies.
export async function readCompletionStream(body, onDelta = () => {}, onUsage = () => {}) {
  if (!body) throw new Error("Missing completion stream");
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", reply = "", done = false;
  function consume(line) {
    if (!line.startsWith("data:")) return;
    const payload = line.slice(5).trim();
    if (!payload) return;
    if (payload === "[DONE]") { done = true; return; }
    const event = JSON.parse(payload);
    if (event.error) throw new Error("Provider stream error");
    if (event.usage) onUsage(event.usage);
    const choice = event.choices?.[0];
    if (choice?.finish_reason === "content_filter") throw new Error("Filtered completion");
    const delta = choice?.delta?.content;
    if (typeof delta === "string" && delta) {
      reply += delta;
      if (reply.length > 100000) throw new Error("Completion too large");
      onDelta(delta);
    }
  }
  try {
    while (!done) {
      const chunk = await reader.read();
      buffer += decoder.decode(chunk.value, {stream: !chunk.done});
      if (buffer.length > 1000000) throw new Error("Stream buffer too large");
      let newline;
      while (!done && (newline = buffer.indexOf("\n")) !== -1) {
        consume(buffer.slice(0, newline).replace(/\r$/, ""));
        buffer = buffer.slice(newline + 1);
      }
      if (chunk.done) { if (!done && buffer) consume(buffer); break; }
    }
    if (!done || !reply.trim()) throw new Error("Incomplete completion stream");
    return reply.trim();
  } finally {
    try { await reader.cancel(); } catch {}
    reader.releaseLock();
  }
}
