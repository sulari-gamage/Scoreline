import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { isRateLimited } from './retryBaseQuery';

/** Failure categories the UI can explain to the user. */
export type AppErrorKind = 'network' | 'timeout' | 'rateLimited' | 'unauthorized' | 'notFound' | 'server' | 'unknown';

const USER_MESSAGES: Record<AppErrorKind, string> = {
  network: 'No internet connection. Check your network and try again.',
  timeout: 'The request took too long. Please try again.',
  rateLimited: 'Too many requests right now. Please wait a minute and try again.',
  unauthorized: 'Your session has expired. Please sign in again.',
  notFound: 'We could not find what you were looking for.',
  server: 'The service is unavailable right now. Please try again later.',
  unknown: 'Something unexpected happened. Please try again.',
};

/** Maps an RTK Query error to a category without exposing raw server details. */
export function classifyError(error: unknown): AppErrorKind {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return 'unknown';
  }
  if (isRateLimited(error as FetchBaseQueryError)) return 'rateLimited';
  const { status } = error as FetchBaseQueryError;
  if (status === 'TIMEOUT_ERROR') return 'timeout';
  if (status === 'FETCH_ERROR') return 'network';
  if (typeof status !== 'number') return 'unknown';
  if (status === 401 || status === 403) return 'unauthorized';
  if (status === 404) return 'notFound';
  if (status >= 500) return 'server';
  return 'unknown';
}

/** Friendly message for any error from the API layer. */
export function getErrorMessage(error: unknown): string {
  return USER_MESSAGES[classifyError(error)];
}
