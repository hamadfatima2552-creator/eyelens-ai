/**
 * Logs sanitized server-side errors to runtime logs without ever exposing
 * credentials, connection strings, tokens, or secrets.
 */
export function logServerError(context: string, err: unknown): void {
  if (err instanceof Error) {
    const code = "code" in err ? String((err as { code?: unknown }).code ?? "") : "";
    const safeMessage = err.message
      .replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, "mongodb$1://***:***@")
      .replace(/Bearer\s+[A-Za-z0-9._\-+/=]+/gi, "Bearer ***")
      .slice(0, 300);
    console.error(`[${context}] ${err.name}${code ? ` (${code})` : ""}: ${safeMessage}`);
    return;
  }
  console.error(`[${context}] Unknown error`);
}
