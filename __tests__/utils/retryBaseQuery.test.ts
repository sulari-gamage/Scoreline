import type { BaseQueryApi, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { getErrorMessage } from '../../src/services/api/errors';
import { isRateLimited, withRetry } from '../../src/services/api/retryBaseQuery';

const rateLimited: FetchBaseQueryError = { status: 'PARSING_ERROR', originalStatus: 429, data: 'error code: 1015', error: 'bad json' };
const notFound: FetchBaseQueryError = { status: 404, data: null };

function fakeApi(aborted = false): BaseQueryApi {
  const controller = new AbortController();
  if (aborted) {
    controller.abort();
  }
  return { signal: controller.signal } as BaseQueryApi;
}

/** A base query that returns the given results in order, counting calls. */
type Result = { data: unknown; error?: undefined } | { error: FetchBaseQueryError; data?: undefined };

function scripted(results: Result[]) {
  let calls = 0;
  return jest.fn(async (): Promise<Result> => {
    calls += 1;
    return results[Math.min(calls - 1, results.length - 1)];
  });
}

const noWait = jest.fn(async () => undefined);

describe('withRetry', () => {
  beforeEach(() => noWait.mockClear());

  it('retries a rate-limited request and returns the later success', async () => {
    const base = scripted([{ error: rateLimited }, { error: { status: 429, data: null } }, { data: { ok: true } }]);
    const result = await withRetry(base, [1, 2, 3], noWait)('/x', fakeApi(), {});

    expect(result).toEqual({ data: { ok: true } });
    expect(base).toHaveBeenCalledTimes(3);
    expect(noWait).toHaveBeenCalledTimes(2);
  });

  it('does not retry errors that another try cannot fix', async () => {
    const base = scripted([{ error: notFound }]);
    const result = await withRetry(base, [1, 2, 3], noWait)('/x', fakeApi(), {});

    expect(result.error).toBe(notFound);
    expect(base).toHaveBeenCalledTimes(1);
  });

  it('gives up after the last delay, and never retries a cancelled request', async () => {
    const always = scripted([{ error: { status: 'FETCH_ERROR', error: 'offline' } }]);
    await withRetry(always, [1, 2], noWait)('/x', fakeApi(), {});
    expect(always).toHaveBeenCalledTimes(3);

    const cancelled = scripted([{ error: rateLimited }]);
    await withRetry(cancelled, [1, 2], noWait)('/x', fakeApi(true), {});
    expect(cancelled).toHaveBeenCalledTimes(1);
  });
});

describe('rate limit errors', () => {
  it('recognise a 429 whether or not the body was JSON, and explain it plainly', () => {
    expect(isRateLimited(rateLimited)).toBe(true);
    expect(isRateLimited({ status: 429, data: null })).toBe(true);
    expect(isRateLimited(notFound)).toBe(false);
    expect(getErrorMessage(rateLimited)).toBe('Too many requests right now. Please wait a minute and try again.');
  });
});
