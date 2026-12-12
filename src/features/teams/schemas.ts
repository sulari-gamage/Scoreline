import { z } from 'zod';
import { isHttpsUrl } from '../../utils/url';
import type { Team } from './types';

/**
 * Validates one team as TheSportsDB returns it. Most fields may be null, and
 * unknown fields are ignored. Anything that does not match is skipped.
 */
const rawTeamSchema = z.object({
  idTeam: z.string().min(1),
  strTeam: z.string().min(1),
  strLeague: z.string().nullish(),
  strCountry: z.string().nullish(),
  strStadium: z.string().nullish(),
  strDescriptionEN: z.string().nullish(),
  strBadge: z.string().nullish(),
});

const envelopeSchema = z.object({
  teams: z.array(z.unknown()).nullish(),
});

/** Trims text and turns empty values into undefined. */
function cleanText(value: string | null | undefined): string | undefined {
  const trimmed = value?.replace(/\s+/g, ' ').trim() ?? '';
  return trimmed.length > 0 ? trimmed : undefined;
}

function toTeam(raw: z.infer<typeof rawTeamSchema>, fallbackLeague: string): Team {
  return {
    id: raw.idTeam,
    name: cleanText(raw.strTeam) ?? raw.strTeam,
    league: cleanText(raw.strLeague) ?? fallbackLeague,
    country: cleanText(raw.strCountry),
    stadium: cleanText(raw.strStadium),
    description: cleanText(raw.strDescriptionEN),
    // Only HTTPS images are used, so no insecure content is loaded.
    badgeUrl: isHttpsUrl(raw.strBadge) ? raw.strBadge : undefined,
  };
}

/**
 * Converts an untrusted API payload into teams.
 * An unexpected shape gives an empty list, and bad entries are skipped
 * without failing the rest of the list.
 */
export function parseTeams(payload: unknown, fallbackLeague = ''): Team[] {
  const envelope = envelopeSchema.safeParse(payload);
  if (!envelope.success || !envelope.data.teams) {
    return [];
  }

  return envelope.data.teams.flatMap((item) => {
    const parsed = rawTeamSchema.safeParse(item);
    return parsed.success ? [toTeam(parsed.data, fallbackLeague)] : [];
  });
}
