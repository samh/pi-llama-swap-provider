type LoadingListener = (message: string | undefined) => void;

interface ModelStatus {
  id?: string;
  aliases?: string[];
  state?: string;
  loadingProgress?: number;
  loadingMessage?: string;
}

function loadingMessage(data: string, modelId: string): string | undefined {
  const models: ModelStatus[] = JSON.parse(data);
  const model = models.find((entry) => entry?.id === modelId)
    ?? models.find((entry) => Array.isArray(entry?.aliases) && entry.aliases.includes(modelId));
  if (model?.state !== "starting") return;

  const progress = model.loadingProgress;
  const percent = typeof progress === "number" && progress >= 0 && progress <= 1
    ? ` ${Math.round(progress * 100)}%`
    : "";
  const detail = typeof model.loadingMessage === "string"
    ? model.loadingMessage.replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, " ").trim().slice(0, 120)
    : "";
  return `Loading model${percent}${detail ? ` · ${detail}` : ""}`;
}

export async function watchModelLoading(
  delegate: typeof fetch,
  baseUrl: string,
  modelId: string,
  authorization: string | null,
  signal: AbortSignal,
  onMessage: LoadingListener,
): Promise<void> {
  try {
    const url = new URL(baseUrl);
    url.pathname = url.pathname.replace(/\/v1\/?$/, "") + "/api/events";
    const headers = new Headers({ accept: "text/event-stream" });
    if (authorization) headers.set("authorization", authorization);
    const response = await delegate(url, { headers, signal, redirect: "error" });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("text/event-stream")) {
      await response.body?.cancel();
      return;
    }
    if (!response.body) return;

    let pending = "";
    const reader = response.body.pipeThrough(new TextDecoderStream(), { signal }).getReader();
    try {
      while (!signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (pending + value).split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:") || signal.aborted) continue;
          try {
            const event = JSON.parse(line.slice(5));
            if (event?.type === "modelStatus" && typeof event.data === "string") {
              onMessage(loadingMessage(event.data, modelId));
            }
          } catch {
            // Skip malformed events and keep listening for the next status.
          }
        }
      }
    } finally {
      try {
        await reader.cancel();
      } finally {
        reader.releaseLock();
      }
    }
  } catch {
    // Status is optional. An unavailable events feed must not fail inference.
  } finally {
    onMessage(undefined);
  }
}
