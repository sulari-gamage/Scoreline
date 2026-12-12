import { z } from 'zod';
import { cleanText } from '../../utils/text';

/** League details the app uses, read from TheSportsDB's league lookup. */
export interface LeagueDetails {
  /** TheSportsDB league ID. */
  id: string;
  name?: string;
  sport?: string;
  /** Current season label, e.g. "2026-2027". */
  season?: string;
  /** Date of the league's first event, as YYYY-MM-DD. */
  firstEvent?: string;
  description?: string;
}

const rawLeagueSchema = z.object({
  idLeague: z.string().min(1),
  strLeague: z.string().nullish(),
  strSport: z.string().nullish(),
  strCurrentSeason: z.string().nullish(),
  dateFirstEvent: z.string().nullish(),
  strDescriptionEN: z.string().nullish(),
});

const envelopeSchema = z.object({
  leagues: z.array(z.unknown()).nullish(),
});

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Converts an untrusted league payload into details. Returns null when the
 * payload has no usable league, so one bad response cannot break the others.
 */
export function parseLeagueDetails(payload: unknown): LeagueDetails | null {
  const envelope = envelopeSchema.safeParse(payload);
  if (!envelope.success || !envelope.data.leagues) {
    return null;
  }

  for (const item of envelope.data.leagues) {
    const parsed = rawLeagueSchema.safeParse(item);
    if (!parsed.success) {
      continue;
    }
    const raw = parsed.data;
    const date = cleanText(raw.dateFirstEvent);
    return {
      id: raw.idLeague,
      name: cleanText(raw.strLeague),
      sport: cleanText(raw.strSport),
      season: cleanText(raw.strCurrentSeason),
      firstEvent: date && ISO_DATE_PATTERN.test(date) ? date : undefined,
      description: cleanText(raw.strDescriptionEN),
    };
  }

  return null;
}
