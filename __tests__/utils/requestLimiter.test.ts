import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import {
  createRequestLimiter,
  withRequestLimit,
  type RequestLimiter,
} from '../../src/services/api/requestLimiter';

/** A task that stays running until the test finishes it. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Lets queued promise callbacks run. */
const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

describe('createRequestLimiter', () => {
  it('never runs more than the limit at once, and runs every task in order', async () => {
    const limit = createRequestLimiter(2);
    const tasks = [0, 1, 2, 3, 4].map(() => deferred<number>());
    const started: number[] = [];
    let running = 0;
    let mostRunning = 0;

    const results = tasks.map((task, index) =>
      limit(async () => {
        started.push(index);
        running += 1;
        mostRunning = Math.max(mostRunning, running);
        const value = await task.promise;
        running -= 1;
        return value;
      }),
    );

    await flush();
    expect(started).toEqual([0, 1]);

    tasks.forEach((task, index) => task.resolve(index * 10));
    await expect(Promise.all(results)).resolves.toEqual([0, 10, 20, 30, 40]);
    expect(started).toEqual([0, 1, 2, 3, 4]);
    expect(mostRunning).toBe(2);
  });

  it('frees the place of a failed task so the queue keeps moving', async () => {
    const limit = createRequestLimiter(1);
    const failing = limit(async () => {
      throw new Error('network down');
    });
    const next = limit(async () => 'ok');

    await expect(failing).rejects.toThrow('network down');
    await expect(next).resolves.toBe('ok');
  });

  it('rejects a limit below 1', () => {
    expect(() => createRequestLimiter(0)).toThrow(RangeError);
  });
});

describe('withRequestLimit', () => {
  it('passes each request through the limiter and returns its result', async () => {
    const baseQuery = jest.fn(async () => ({ data: { ok: true } }));
    let limiterCalls = 0;
    const limiter: RequestLimiter = (task) => {
      limiterCalls += 1;
      return task();
    };
    const limited = withRequestLimit(baseQuery, limiter);
    const api = { signal: new AbortController().signal } as BaseQueryApi;

    await expect(limited('/lookupteam.php', api, {})).resolves.toEqual({ data: { ok: true } });
    expect(limiterCalls).toBe(1);
    expect(baseQuery).toHaveBeenCalledWith('/lookupteam.php', api, {});
  });
});
