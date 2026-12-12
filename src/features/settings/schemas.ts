import { z } from 'zod';
import { DEFAULT_LEAGUE_ID, LEAGUE_IDS } from '../teams/leagues';

/**
 * Validates settings read back from storage. An unknown league falls back to
 * the default, so settings saved before leagues existed still load.
 */
export const settingsSchema = z.object({
  showTeamBadges: z.boolean(),
  confirmSignOut: z.boolean(),
  leagueId: z.enum(LEAGUE_IDS).catch(DEFAULT_LEAGUE_ID),
});
