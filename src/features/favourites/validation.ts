import { z } from 'zod';

/** Longest personal note a user can save for a team. */
export const MAX_NOTE_LENGTH = 280;

/** Most notes a user can keep on one league, team or player. */
export const MAX_NOTES = 20;

/**
 * Photos are stored as base64 data URIs in MMKV, so the size is capped to keep
 * storage small and reads fast. About 1 MB of base64 is roughly 750 KB of image.
 */
const MAX_PHOTO_DATA_URI_LENGTH = 1_000_000;

/** Only JPEG and PNG data URIs are accepted, so arbitrary content cannot be stored. */
const PHOTO_DATA_URI_PATTERN = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;

/** True when a value is a size-limited JPEG or PNG data URI. */
export function isAllowedPhotoDataUri(value: string): boolean {
  return value.length <= MAX_PHOTO_DATA_URI_LENGTH && PHOTO_DATA_URI_PATTERN.test(value);
}

/** Validates the note typed by the user before it is saved. */
export const noteSchema = z
  .string()
  .trim()
  .max(MAX_NOTE_LENGTH, `Notes can be up to ${MAX_NOTE_LENGTH} characters.`);
