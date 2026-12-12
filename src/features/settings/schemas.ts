import { z } from 'zod';
import { DEFAULT_LEAGUE_ID, LEAGUE_IDS } from '../teams/leagues';

/**
 * Validates settings read back from storage. Settings saved by an older version
 * still load: an unknown league or a missing dark-mode value falls back to its default.
 */
export const settingsSchema = z.object({
  showTeamBadges: z.boolean(),
  confirmSignOut: z.boolean(),
  leagueId: z.enum(LEAGUE_IDS).catch(DEFAULT_LEAGUE_ID),
  darkMode: z.boolean().catch(false),
});
