// Browser-only storage for the user's API key. The key lives in localStorage
// and is NEVER written into a document operation (the op log is immutable and
// synced). This is editor/session concern, kept out of the recognition engine.

const KEY_STORAGE = "ph-openrouter-api-key";

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEY_STORAGE) ?? "";
}

export function setApiKey(key: string): void {
  if (typeof window === "undefined") return;
  if (key) window.localStorage.setItem(KEY_STORAGE, key);
  else window.localStorage.removeItem(KEY_STORAGE);
}
