import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { isRateLimited } from './retryBaseQuery';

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

/**
 * Most sports API requests started in any one minute. The free key allows
 * about 30; staying a little under leaves room for retries.
 */
export const MAX_REQUESTS_PER_MINUTE = 25;

const ONE_MINUTE_MS = 60_000;

/** Keeps requests under the per-minute budget. */
export interface RequestPacer {
  /** Runs the task once the budget allows. */
  run: RequestLimiter;
  /** Holds back every new start for this long, from now. */
  pauseFor: (ms: number) => void;
}

/** Time source for the pacer, replaceable in tests. */
export interface PacerClock {
  now: () => number;
  sleep: (ms: number) => Promise<void>;
}

const realClock: PacerClock = {
  now: () => Date.now(),
  sleep: (ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
};

/**
 * Returns a function that lets at most `maxPerWindow` tasks start in any
 * rolling `windowMs`. When the budget is used up, the next task waits until
 * the oldest start is a full window ago, instead of being sent and refused by
 * the server. Tasks start in the order they arrive.
 */
export function createRequestPacer(
  maxPerWindow: number = MAX_REQUESTS_PER_MINUTE,
  windowMs: number = ONE_MINUTE_MS,
  clock: PacerClock = realClock,
): RequestPacer {
  if (!Number.isInteger(maxPerWindow) || maxPerWindow < 1) {
    throw new RangeError('maxPerWindow must be a whole number of at least 1.');
  }
  if (!(windowMs > 0)) {
    throw new RangeError('windowMs must be greater than 0.');
  }

  /** Start times inside the current window, oldest first. */
  const starts: number[] = [];
  /** Reservations are made one at a time, so the order is kept. */
  let previousTurn: Promise<void> = Promise.resolve();
  /** No request starts before this time, after the server has refused one. */
  let pausedUntil = 0;

  const reserve = async () => {
    for (;;) {
      const now = clock.now();
      if (now < pausedUntil) {
        await clock.sleep(pausedUntil - now);
        continue;
      }
      while (starts.length > 0 && now - starts[0] >= windowMs) {
        starts.shift();
      }
      if (starts.length < maxPerWindow) {
        starts.push(now);
        return;
      }
      await clock.sleep(starts[0] + windowMs - now);
    }
  };

  return {
    run: <T>(task: () => Promise<T>) => {
      const turn = previousTurn.then(reserve);
      previousTurn = turn.catch(() => undefined);
      return turn.then(task);
    },
    pauseFor: (ms: number) => {
      pausedUntil = Math.max(pausedUntil, clock.now() + ms);
    },
  };
}

type FetchQuery = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

/**
 * How long every request waits after the server refuses one for being too
 * many. The server counts requests per minute, and it may have counted
 * requests this app session never saw (for example from before a restart),
 * so waiting the full minute gives it a clean start.
 */
export const RATE_LIMIT_PAUSE_MS = ONE_MINUTE_MS;

/**
 * Sends every request through the pacer. When the server still refuses one,
 * all requests pause for a minute; the refused one is then tried again by
 * `withRetry`, which waits in the same queue, instead of failing straight away.
 */
export function withRequestPacing(
  baseQuery: FetchQuery,
  pacer: RequestPacer = createRequestPacer(),
): FetchQuery {
  return async (args, api, extraOptions) => {
    const result = await pacer.run(async () => baseQuery(args, api, extraOptions));
    if (isRateLimited(result.error)) {
      pacer.pauseFor(RATE_LIMIT_PAUSE_MS);
    }
    return result;
  };
}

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
