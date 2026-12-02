const FALLBACK_CHAIN: Record<string, string[]> = {
  "gemini-4-hydrogen": ["gemini-3.8-flash", "gemini-3.1-flash-lite"],
  "gemini-4-neon": ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.1-flash-lite"],
  "gemini-4-carbon": ["gemini-4-neon", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.1-flash-lite"],
  "gemini-3.8-flash": ["gemini-4-hydrogen", "gemini-3.1-flash-lite"],
  "gemini-3.1-flash-lite": ["gemini-3.8-flash", "gemini-4-hydrogen"],
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function buildBodyForModel(
  model: string,
  body: Record<string, unknown>,
  thinkingLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW"
): Record<string, unknown> {
  // Gemini 4 models default to HIGH thinking, which can take 20s+ and time out serverless routes.
  // Inject LOW thinkingLevel automatically unless caller explicitly provided thinkingConfig.
  if (!model.startsWith("gemini-4-")) {
    return body;
  }

  const existingGenConfig =
    body.generationConfig && typeof body.generationConfig === "object"
      ? (body.generationConfig as Record<string, unknown>)
      : {};

  if (existingGenConfig.thinkingConfig) {
    return body;
  }

  return {
    ...body,
    generationConfig: {
      ...existingGenConfig,
      thinkingConfig: {
        thinkingLevel,
      },
    },
  };
}

export interface GeminiCallResult {
  response: Response;
  usedModel: string;
  fellBackFrom?: string;
}

/**
 * Calls Google Gemini generateContent with automatic LOW thinkingLevel for Gemini 4,
 * timeout recovery, and fallback model when the primary model is overloaded (503 / 429 / timeout).
 */
export async function callGeminiWithFallback(params: {
  apiKey: string;
  primaryModel: string;
  body: Record<string, unknown>;
  timeoutMs?: number;
  thinkingLevel?: "LOW" | "MEDIUM" | "HIGH";
  retriesOnPrimary?: number;
}): Promise<GeminiCallResult> {
  const {
    apiKey,
    primaryModel,
    body,
    timeoutMs = 20_000,
    thinkingLevel = "LOW",
    retriesOnPrimary = 1,
  } = params;

  const fallbacks = FALLBACK_CHAIN[primaryModel] ?? ["gemini-3.8-flash", "gemini-4-hydrogen"];
  const modelsToTry = Array.from(new Set([primaryModel, ...fallbacks]));

  let lastResponse: Response | null = null;
  let lastError: unknown = null;
  let lastUsedModel = primaryModel;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    const maxAttemptsForModel = i === 0 ? Math.max(1, retriesOnPrimary + 1) : 1;
    const payload = buildBodyForModel(model, body, thinkingLevel);

    for (let attempt = 0; attempt < maxAttemptsForModel; attempt++) {
      if (attempt > 0) {
        await sleep(350);
      }

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            signal: AbortSignal.timeout(timeoutMs),
            body: JSON.stringify(payload),
          }
        );

        lastResponse = response;
        lastUsedModel = model;

        if (response.ok) {
          return {
            response,
            usedModel: model,
            fellBackFrom: model !== primaryModel ? primaryModel : undefined,
          };
        }

        // Stop immediately on hard client/auth errors (400, 401, 403)
        if (!isRetryableStatus(response.status) && response.status !== 404) {
          return { response, usedModel: model };
        }

        if (response.status === 404) {
          break; // try next fallback model
        }
      } catch (err: unknown) {
        lastError = err;
        lastUsedModel = model;
        // On timeout or transient network error, break to try fallback model quickly
        break;
      }
    }
  }

  if (lastResponse) {
    return {
      response: lastResponse,
      usedModel: lastUsedModel,
    };
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Không thể kết nối tới máy chủ Google Gemini (timeout).");
}
