import { z } from 'zod';
import { LEAGUE_IDS } from '../teams/leagues';
import { isAllowedPhotoDataUri, MAX_NOTE_LENGTH } from './validation';

/**
 * Validate favourites read back from storage. Anything that does not match is
 * discarded, so corrupted or edited data never reaches the UI.
 */
const httpsUrl = z.string().regex(/^https:\/\//);

const teamSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  league: z.string(),
  country: z.string().optional(),
  stadium: z.string().optional(),
  description: z.string().optional(),
  badgeUrl: httpsUrl.optional(),
});

/** Note and photo fields, shared by every kind of favourite. */
const personalNotesFields = {
  note: z.string().max(MAX_NOTE_LENGTH).optional(),
  photoUri: z.string().refine(isAllowedPhotoDataUri).optional(),
};

const favouriteEntrySchema = z.object({
  team: teamSchema,
  savedAt: z.string(),
  ...personalNotesFields,
});

/** Saved teams. */
export const favouritesFileSchema = z.record(z.string(), favouriteEntrySchema);

/** Saved leagues. Only leagues the app knows are accepted. */
export const favouriteLeaguesFileSchema = z.record(
  z.string(),
  z.object({
    leagueId: z.enum(LEAGUE_IDS),
    savedAt: z.string(),
    ...personalNotesFields,
  }),
);

/** Saved players. */
export const favouritePlayersFileSchema = z.record(
  z.string(),
  z.object({
    player: z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      team: z.string().optional(),
      position: z.string().optional(),
      imageUrl: httpsUrl.optional(),
    }),
    savedAt: z.string(),
    ...personalNotesFields,
  }),
);
