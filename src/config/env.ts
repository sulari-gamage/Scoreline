/** Public, non-secret application configuration. Never put keys or passwords here. */

/** Base URL of the authentication API (HTTPS only). */
export const AUTH_API_BASE_URL = 'https://dummyjson.com';

/** Requests that take longer than this are aborted so the UI never waits forever. */
export const REQUEST_TIMEOUT_MS = 15_000;

/**
 * Sports data API (TheSportsDB). "123" is the public test key.
 * The older key "3" is disabled by the provider.
 */
export const SPORTS_API_BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123';

/** League shown on the Home screen. */
export const DEFAULT_LEAGUE = 'English Premier League';

/** Shown on the Profile screen. Keep in step with package.json. */
export const APP_VERSION = '0.0.1';
