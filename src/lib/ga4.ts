const GA4_ID_PATTERN = /^G-[A-Z0-9]+$/i;

/**
 * Validates a GA4 measurement ID. Returns the normalised (trimmed,
 * upper-case) ID, or null when the value is unset or not a `G-` ID, so
 * callers can render nothing instead of loading a broken tag.
 */
export function parseGa4Id(raw: string | undefined | null): string | null {
  const value = (raw ?? "").trim();
  if (!GA4_ID_PATTERN.test(value)) return null;
  return value.toUpperCase();
}
