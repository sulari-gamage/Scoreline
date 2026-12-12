import { z } from 'zod';
import { cleanText } from '../../utils/text';
import type { Match } from './types';

/** Accepts text or a number, because TheSportsDB sends both for scores. */
const flexibleText = z.union([z.string(), z.number()]).nullish();

const rawMatchSchema = z.object({
  idEvent: z.string().min(1),
  strHomeTeam: z.string().nullish(),
  strAwayTeam: z.string().nullish(),
  strEvent: z.string().nullish(),
  intHomeScore: flexibleText,
  intAwayScore: flexibleText,
  dateEvent: z.string().nullish(),
  strTime: z.string().nullish(),
  strVenue: z.string().nullish(),
});

const envelopeSchema = z.object({
  events: z.array(z.unknown()).nullish(),
});

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(\d{2}):(\d{2}):\d{2}$/;

function toText(value: string | number | null | undefined): string | undefined {
  return cleanText(value === undefined || value === null ? undefined : String(value));
}

function toMatch(raw: z.infer<typeof rawMatchSchema>): Match | null {
  const homeTeam = cleanText(raw.strHomeTeam);
  const awayTeam = cleanText(raw.strAwayTeam);

  // Without both team names the match cannot be shown, so it is skipped.
  if (!homeTeam || !awayTeam) {
    return null;
  }

  const date = cleanText(raw.dateEvent);
  const time = cleanText(raw.strTime)?.match(TIME_PATTERN);

  return {
    id: raw.idEvent,
    homeTeam,
    awayTeam,
    homeScore: toText(raw.intHomeScore),
    awayScore: toText(raw.intAwayScore),
    date: date && ISO_DATE_PATTERN.test(date) ? date : undefined,
    time: time ? `${time[1]}:${time[2]}` : undefined,
    venue: cleanText(raw.strVenue),
  };
}

/**
 * Converts an untrusted match payload into matches. A null or unexpected list
 * gives an empty result, and entries without both team names are skipped.
 */
export function parseMatches(payload: unknown): Match[] {
  const envelope = envelopeSchema.safeParse(payload);
  if (!envelope.success || !envelope.data.events) {
    return [];
  }

  return envelope.data.events.flatMap((item) => {
    const parsed = rawMatchSchema.safeParse(item);
    const match = parsed.success ? toMatch(parsed.data) : null;
    return match ? [match] : [];
  });
}
