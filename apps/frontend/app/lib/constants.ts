// Cookie keys for resolution storage
export const COOKIE_KEYS = {
  RESOLUTIONS: 'user_resolutions',
  VISITED_RESOLUTIONS: 'visited_resolutions',
} as const;

/**
 * Safely parses JSON with error handling and default value fallback.
 * Prevents crashes from corrupted or malformed JSON in cookies/storage.
 */
export function safeParseJson<T>(str: string | undefined, defaultValue: T): T {
  if (!str) {
    return defaultValue;
  }

  try {
    return JSON.parse(str) as T;
  } catch {
    return defaultValue;
  }
}
