import { z } from 'zod';
import { cleanText } from '../../utils/text';
import { isHttpsUrl } from '../../utils/url';
import type { LeagueTable, Standing } from './types';

/** TheSportsDB sends numbers as text, and sometimes as numbers. */
const flexibleNumber = z.union([z.string(), z.number()]).nullish();

const rawStandingSchema = z.object({
  idTeam: z.string().min(1),
  strTeam: z.string().nullish(),
  strBadge: z.string().nullish(),
  strSeason: z.string().nullish(),
  intRank: flexibleNumber,
  intPlayed: flexibleNumber,
  intWin: flexibleNumber,
  intDraw: flexibleNumber,
  intLoss: flexibleNumber,
  intGoalDifference: flexibleNumber,
  intPoints: flexibleNumber,
  dateUpdated: z.string().nullish(),
});

const envelopeSchema = z.object({
  table: z.array(z.unknown()).nullish(),
});

const UPDATED_PATTERN = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})(?::\d{2})?$/;

/** Whole number from text or a number; anything else gives undefined. */
function toInteger(value: string | number | null | undefined): number | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : undefined;
}

function toStanding(raw: z.infer<typeof rawStandingSchema>): Standing | null {
  const team = cleanText(raw.strTeam);
  const rank = toInteger(raw.intRank);
  const points = toInteger(raw.intPoints);

  // A row without a name, position or points cannot be placed in the table.
  if (!team || rank === undefined || rank < 1 || points === undefined) {
    return null;
  }

  return {
    teamId: raw.idTeam,
    team,
    badgeUrl: isHttpsUrl(raw.strBadge) ? raw.strBadge : undefined,
    rank,
    played: toInteger(raw.intPlayed) ?? 0,
    won: toInteger(raw.intWin) ?? 0,
    drawn: toInteger(raw.intDraw) ?? 0,
    lost: toInteger(raw.intLoss) ?? 0,
    goalDifference: toInteger(raw.intGoalDifference) ?? 0,
    points,
  };
}

/** Turns "2026-12-12 20:16:02" into "2026-12-12 20:16"; other formats are dropped. */
function toUpdatedAt(value: string | null | undefined): string | undefined {
  const match = cleanText(value)?.match(UPDATED_PATTERN);
  return match ? `${match[1]} ${match[2]}` : undefined;
}

/**
 * Converts an untrusted league table payload. A missing or unexpected table
 * gives no rows, invalid rows are skipped, and rows are sorted by rank.
 * The update time is the latest one across the rows.
 */
export function parseLeagueTable(payload: unknown): LeagueTable {
  const envelope = envelopeSchema.safeParse(payload);
  const entries = envelope.success ? envelope.data.table ?? [] : [];

  const raws = entries.flatMap((entry) => {
    const parsed = rawStandingSchema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });

  const rows = raws
    .map(toStanding)
    .filter((row): row is Standing => row !== null)
    .sort((a, b) => a.rank - b.rank);

  const updatedAt = raws
    .map((raw) => toUpdatedAt(raw.dateUpdated))
    .filter((value): value is string => value !== undefined)
    .sort()
    .pop();

  return {
    season: raws.map((raw) => cleanText(raw.strSeason)).find(Boolean),
    updatedAt,
    rows,
  };
}
