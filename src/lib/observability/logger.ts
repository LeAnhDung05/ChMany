/**
 * Structured JSON Production Logger & Metrics Helper
 * Redacts PII (emails, tokens, secrets) before emitting structured log lines
 * compatible with Vercel Logs, Datadog, Sentry breadcrumbs, or Logtail.
 */

type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEY_PATTERN = /(password|secret|token|key|authorization|cookie|signature)/i;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

function redactValue(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replace(EMAIL_PATTERN, "[redacted-email]");
  }
  if (Array.isArray(value)) {
    return value.map(redactValue);
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEY_PATTERN.test(k) ? "[redacted]" : redactValue(v);
    }
    return out;
  }
  return value;
}

function emit(level: LogLevel, event: string, context?: Record<string, unknown>) {
  const payload = {
    ts: new Date().toISOString(),
    level,
    service: "chmany-web",
    event,
    ...(context ? (redactValue(context) as Record<string, unknown>) : {}),
  };

  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export const logger = {
  info: (event: string, context?: Record<string, unknown>) => emit("info", event, context),
  warn: (event: string, context?: Record<string, unknown>) => emit("warn", event, context),
  error: (event: string, error?: unknown, context?: Record<string, unknown>) =>
    emit("error", event, {
      ...context,
      errorMessage: error instanceof Error ? error.message : error ? String(error) : undefined,
      errorName: error instanceof Error ? error.name : undefined,
    }),
  metric: (name: string, value: number, tags?: Record<string, string | number | boolean>) =>
    emit("info", "metric", { metric: name, value, ...(tags ?? {}) }),
};
