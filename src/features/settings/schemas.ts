import { z } from 'zod';

/** Validates settings read back from storage. Anything else falls back to defaults. */
export const settingsSchema = z.object({
  showTeamBadges: z.boolean(),
  confirmSignOut: z.boolean(),
});
