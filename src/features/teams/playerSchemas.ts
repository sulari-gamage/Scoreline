import { z } from 'zod';
import { cleanText } from '../../utils/text';
import { sizedImageUrl } from '../../utils/imageSize';
import { isHttpsUrl } from '../../utils/url';
import type { Player } from './types';

/** Accepts text or a number, because TheSportsDB sends both for some fields. */
const flexibleText = z.union([z.string(), z.number()]).nullish();

/**
 * Validates one player as TheSportsDB returns it. Most fields may be null, and
 * unknown fields are ignored. Anything that does not match is skipped.
 */
const rawPlayerSchema = z.object({
  idPlayer: z.string().min(1),
  strPlayer: z.string().min(1),
  idTeam: z.string().nullish(),
  strTeam: z.string().nullish(),
  strPosition: z.string().nullish(),
  strNumber: flexibleText,
  strNationality: z.string().nullish(),
  strBirthLocation: z.string().nullish(),
  dateBorn: z.string().nullish(),
  strHeight: z.string().nullish(),
  strThumb: z.string().nullish(),
  strCutout: z.string().nullish(),
  strDescriptionEN: z.string().nullish(),
});

const squadEnvelopeSchema = z.object({
  player: z.array(z.unknown()).nullish(),
});

/** The single-player lookup wraps its result in "players" rather than "player". */
const singleEnvelopeSchema = z.object({
  players: z.array(z.unknown()).nullish(),
});

function toText(value: string | number | null | undefined): string | undefined {
  return cleanText(value === undefined || value === null ? undefined : String(value));
}

function toPlayer(raw: z.infer<typeof rawPlayerSchema>): Player {
  return {
    id: raw.idPlayer,
    name: cleanText(raw.strPlayer) ?? raw.strPlayer,
    team: cleanText(raw.strTeam),
    teamId: cleanText(raw.idTeam),
    position: cleanText(raw.strPosition),
    number: toText(raw.strNumber),
    nationality: cleanText(raw.strNationality),
    birthPlace: cleanText(raw.strBirthLocation),
    dateBorn: cleanText(raw.dateBorn),
    height: cleanText(raw.strHeight),
    // Only HTTPS images are used, so no insecure content is loaded.
    imageUrl: sizedImageUrl(isHttpsUrl(raw.strThumb) ? raw.strThumb : undefined, 'medium'),
    cutoutUrl: sizedImageUrl(isHttpsUrl(raw.strCutout) ? raw.strCutout : undefined, 'medium'),
    description: cleanText(raw.strDescriptionEN),
  };
}

/**
 * Converts an untrusted player payload into players. An unexpected shape gives
 * an empty list, and bad entries are skipped without failing the rest.
 */
export function parsePlayers(payload: unknown): Player[] {
  const envelope = squadEnvelopeSchema.safeParse(payload);
  if (!envelope.success || !envelope.data.player) {
    return [];
  }

  return envelope.data.player.flatMap((item) => {
    const parsed = rawPlayerSchema.safeParse(item);
    return parsed.success ? [toPlayer(parsed.data)] : [];
  });
}

/** Converts a single-player lookup into a player, or null if the payload has none. */
export function parseSinglePlayer(payload: unknown): Player | null {
  const envelope = singleEnvelopeSchema.safeParse(payload);
  if (!envelope.success || !envelope.data.players) {
    return null;
  }

  for (const item of envelope.data.players) {
    const parsed = rawPlayerSchema.safeParse(item);
    if (parsed.success) {
      return toPlayer(parsed.data);
    }
  }
  return null;
}
