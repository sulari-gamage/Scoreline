import { z } from 'zod';
import { isAllowedPhotoDataUri, MAX_NOTE_LENGTH } from './validation';

/**
 * Validates favourites read back from storage. Anything that does not match is
 * discarded, so corrupted or edited data never reaches the UI.
 */
const teamSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  league: z.string(),
  country: z.string().optional(),
  stadium: z.string().optional(),
  description: z.string().optional(),
  badgeUrl: z
    .string()
    .regex(/^https:\/\//)
    .optional(),
});

const favouriteEntrySchema = z.object({
  team: teamSchema,
  savedAt: z.string(),
  note: z.string().max(MAX_NOTE_LENGTH).optional(),
  photoUri: z.string().refine(isAllowedPhotoDataUri).optional(),
});

export const favouritesFileSchema = z.record(z.string(), favouriteEntrySchema);
