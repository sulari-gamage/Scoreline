import type { BaseQueryApi } from '@reduxjs/toolkit/query';
import {
  createRequestLimiter,
  createRequestPacer,
  RATE_LIMIT_PAUSE_MS,
  withRequestPacing,
  type PacerClock,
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

/** A clock the test moves by hand. Sleeping simply jumps time forward. */
function fakeClock(): PacerClock & { sleeps: number[] } {
  let time = 0;
  const sleeps: number[] = [];
  return {
    sleeps,
    now: () => time,
    sleep: async (ms) => {
      sleeps.push(ms);
      time += ms;
    },
  };
}

describe('createRequestPacer', () => {
  it('starts tasks straight away while the budget lasts', async () => {
    const clock = fakeClock();
    const pace = createRequestPacer(3, 60_000, clock);

    const results = await Promise.all([1, 2, 3].map((n) => pace.run(async () => n)));

    expect(results).toEqual([1, 2, 3]);
    expect(clock.sleeps).toEqual([]);
  });

  it('makes extra tasks wait until the oldest start is a full window ago, in order', async () => {
    const clock = fakeClock();
    const pace = createRequestPacer(2, 60_000, clock);
    const startedAt: { n: number; at: number }[] = [];

    await Promise.all(
      [1, 2, 3, 4].map((n) =>
        pace.run(async () => {
          startedAt.push({ n, at: clock.now() });
        }),
      ),
    );

    expect(startedAt).toEqual([
      { n: 1, at: 0 },
      { n: 2, at: 0 },
      { n: 3, at: 60_000 },
      { n: 4, at: 60_000 },
    ]);
  });

  it('keeps working after a task fails', async () => {
    const pace = createRequestPacer(5, 60_000, fakeClock());

    await expect(pace.run(async () => Promise.reject(new Error('refused')))).rejects.toThrow('refused');
    await expect(pace.run(async () => 'next')).resolves.toBe('next');
  });

  it('rejects a budget below 1', () => {
    expect(() => createRequestPacer(0)).toThrow(RangeError);
  });

  it('holds back every start during a pause', async () => {
    const clock = fakeClock();
    const pace = createRequestPacer(10, 60_000, clock);

    pace.pauseFor(60_000);
    const startedAt = await pace.run(async () => clock.now());

    expect(startedAt).toBe(60_000);
  });
});

describe('withRequestPacing', () => {
  const api = { signal: new AbortController().signal } as BaseQueryApi;
  const refused = { error: { status: 'PARSING_ERROR', originalStatus: 429, data: '', error: 'refused' } } as const;

  it('pauses every request for a minute after the server refuses one', async () => {
    const clock = fakeClock();
    const pacer = createRequestPacer(10, 60_000, clock);
    const baseQuery = jest.fn().mockResolvedValueOnce(refused).mockResolvedValue({ data: 'ok' });
    const paced = withRequestPacing(baseQuery, pacer);

    await expect(paced('/search_all_teams.php', api, {})).resolves.toEqual(refused);
    await expect(paced('/search_all_teams.php', api, {})).resolves.toEqual({ data: 'ok' });

    expect(clock.sleeps).toEqual([RATE_LIMIT_PAUSE_MS]);
  });

  it('does not pause after a normal answer', async () => {
    const clock = fakeClock();
    const baseQuery = jest.fn().mockResolvedValue({ data: 'ok' });
    const paced = withRequestPacing(baseQuery, createRequestPacer(10, 60_000, clock));

    await paced('/lookupteam.php', api, {});
    await paced('/lookupteam.php', api, {});

    expect(clock.sleeps).toEqual([]);
  });
});
