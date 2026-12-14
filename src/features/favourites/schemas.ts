import { z } from 'zod';
import { LEAGUE_IDS } from '../teams/leagues';
import { isAllowedPhotoDataUri, MAX_NOTE_LENGTH, MAX_NOTES } from './validation';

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

/** Notes and photo fields, shared by every kind of favourite. */
const personalNotesFields = {
  notes: z.array(z.string().min(1).max(MAX_NOTE_LENGTH)).max(MAX_NOTES).optional(),
  photoUri: z.string().refine(isAllowedPhotoDataUri).optional(),
};

/**
 * Earlier versions kept one `note` string. It is moved into the `notes` list
 * before checking, so notes saved by those versions are kept.
 */
function moveOldNote(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || !('note' in value)) {
    return value;
  }
  const { note, ...rest } = value as { note?: unknown; notes?: unknown };
  if (typeof note !== 'string' || note.length === 0 || rest.notes !== undefined) {
    return rest;
  }
  return { ...rest, notes: [note] };
}

/** An object schema for a stored favourite that also accepts the old single note. */
function storedFavourite<T extends z.ZodRawShape>(shape: T) {
  return z.preprocess(moveOldNote, z.object({ ...shape, ...personalNotesFields }));
}

const favouriteEntrySchema = storedFavourite({
  team: teamSchema,
  savedAt: z.string(),
});

/** Saved teams. */
export const favouritesFileSchema = z.record(z.string(), favouriteEntrySchema);

/** Saved leagues. Only leagues the app knows are accepted. */
export const favouriteLeaguesFileSchema = z.record(
  z.string(),
  storedFavourite({
    leagueId: z.enum(LEAGUE_IDS),
    savedAt: z.string(),
  }),
);

/** Saved players. */
export const favouritePlayersFileSchema = z.record(
  z.string(),
  storedFavourite({
    player: z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      team: z.string().optional(),
      position: z.string().optional(),
      imageUrl: httpsUrl.optional(),
    }),
    savedAt: z.string(),
  }),
);
