const HTTPS_URL_PATTERN = /^https:\/\/\S+$/i;

/** True when the value is a non-empty HTTPS URL. Rejects insecure or malformed links. */
export function isHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && HTTPS_URL_PATTERN.test(value);
}
