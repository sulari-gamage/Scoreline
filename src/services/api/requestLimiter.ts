import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';

/**
 * How many sports API requests may run at the same time. The free key allows
 * about 30 requests a minute, and a burst (Home starts 12 at once) is what
 * trips the limit. A few at a time spreads them out but still loads quickly.
 */
export const MAX_CONCURRENT_REQUESTS = 3;

export type RequestLimiter = <T>(task: () => Promise<T>) => Promise<T>;

/**
 * Returns a function that runs tasks with at most `maxConcurrent` in progress.
 * Extra tasks wait in a queue and start, in order, as running ones finish.
 * A task that fails still frees its place.
 */
export function createRequestLimiter(maxConcurrent: number = MAX_CONCURRENT_REQUESTS): RequestLimiter {
  if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1) {
    throw new RangeError('maxConcurrent must be a whole number of at least 1.');
  }

  let running = 0;
  const queue: (() => void)[] = [];

  const release = () => {
    running -= 1;
    const next = queue.shift();
    if (next) {
      next();
    }
  };

  return <T>(task: () => Promise<T>) =>
    new Promise<T>((resolve, reject) => {
      const start = () => {
        running += 1;
        // Promise.resolve().then also catches a task that throws straight away.
        Promise.resolve().then(task).then(resolve, reject).finally(release);
      };
      if (running < maxConcurrent) {
        start();
      } else {
        queue.push(start);
      }
    });
}

type FetchQuery = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

/**
 * Wraps a base query so every request goes through the limiter. Put this
 * inside `withRetry`, so a request waiting to retry does not hold a place.
 */
export function withRequestLimit(
  baseQuery: FetchQuery,
  limiter: RequestLimiter = createRequestLimiter(),
): FetchQuery {
  return (args, api, extraOptions) => limiter(async () => baseQuery(args, api, extraOptions));
}
