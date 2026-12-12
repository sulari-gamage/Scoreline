import { DEFAULT_SETTINGS } from '../../src/features/settings/types';
import { settingsReducer, settingsUpdated } from '../../src/features/settings/settingsSlice';
import { settingsSchema } from '../../src/features/settings/schemas';

describe('settings reducer', () => {
  it('starts with the defaults', () => {
    const state = settingsReducer(undefined, { type: 'unknown' });

    expect(state).toEqual({
      showTeamBadges: true,
      confirmSignOut: true,
      leagueId: 'premier-league',
      darkMode: false,
    });
    expect(state).toEqual(DEFAULT_SETTINGS);
  });

  it('turns dark mode on and off', () => {
    const on = settingsReducer(DEFAULT_SETTINGS, settingsUpdated({ darkMode: true }));
    expect(on.darkMode).toBe(true);
    expect(settingsReducer(on, settingsUpdated({ darkMode: false })).darkMode).toBe(false);
  });

  it('changes only the setting in the payload', () => {
    const state = settingsReducer(DEFAULT_SETTINGS, settingsUpdated({ showTeamBadges: false }));

    expect(state.showTeamBadges).toBe(false);
    expect(state.confirmSignOut).toBe(true);
    expect(state.leagueId).toBe('premier-league');
  });

  it('stores the selected league', () => {
    const state = settingsReducer(DEFAULT_SETTINGS, settingsUpdated({ leagueId: 'nba' }));

    expect(state.leagueId).toBe('nba');
  });

  it('ignores keys that are not set in the payload', () => {
    const state = settingsReducer(
      { showTeamBadges: false, confirmSignOut: false, leagueId: 'ipl', darkMode: false },
      settingsUpdated({ confirmSignOut: true }),
    );

    expect(state).toEqual({ showTeamBadges: false, confirmSignOut: true, leagueId: 'ipl', darkMode: false });
  });
});

describe('settingsSchema', () => {
  it('accepts a valid saved value', () => {
    expect(
      settingsSchema.safeParse({ showTeamBadges: false, confirmSignOut: true, leagueId: 'nba' }).success,
    ).toBe(true);
  });

  it('rejects values that are not booleans', () => {
    expect(
      settingsSchema.safeParse({ showTeamBadges: 'yes', confirmSignOut: true, leagueId: 'nba' }).success,
    ).toBe(false);
  });

  it('rejects a saved value with a missing setting', () => {
    expect(settingsSchema.safeParse({ showTeamBadges: true }).success).toBe(false);
  });

  it('loads older settings without dark mode as light', () => {
    const parsed = settingsSchema.parse({
      showTeamBadges: true,
      confirmSignOut: true,
      leagueId: 'nba',
    });

    expect(parsed.darkMode).toBe(false);
  });

  it('falls back to the default league when the saved league is unknown', () => {
    const parsed = settingsSchema.parse({
      showTeamBadges: true,
      confirmSignOut: true,
      leagueId: 'motorsport',
    });

    expect(parsed.leagueId).toBe('premier-league');
  });
});
