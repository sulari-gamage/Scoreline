import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';

/** Waits before each retry: short first, then longer, so a busy server can recover. */
export const RETRY_DELAYS_MS: readonly number[] = [2_000, 5_000, 10_000];

/**
 * True when the server refused the request for being one of too many.
 * TheSportsDB sits behind Cloudflare, whose limit page is HTML rather than
 * JSON, so a 429 can also arrive as a parsing error carrying the original status.
 */
export function isRateLimited(error: FetchBaseQueryError | undefined): boolean {
  if (!error) {
    return false;
  }
  if (error.status === 429) {
    return true;
  }
  return error.status === 'PARSING_ERROR' && error.originalStatus === 429;
}

/** Errors worth another try: rate limits, dropped connections and timeouts. */
export function isRetryable(error: FetchBaseQueryError | undefined): boolean {
  return isRateLimited(error) || error?.status === 'FETCH_ERROR' || error?.status === 'TIMEOUT_ERROR';
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

type FetchQuery = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

/**
 * Wraps a base query so retryable failures are tried again after the delays
 * above. Other errors, and success, are returned straight away. A request
 * cancelled by RTK Query (the screen closed) is not retried.
 */
export function withRetry(
  baseQuery: FetchQuery,
  delays: readonly number[] = RETRY_DELAYS_MS,
  sleep: (ms: number) => Promise<void> = wait,
): FetchQuery {
  return async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);
    for (const delay of delays) {
      if (!isRetryable(result.error) || api.signal.aborted) {
        break;
      }
      await sleep(delay);
      result = await baseQuery(args, api, extraOptions);
    }
    return result;
  };
}
