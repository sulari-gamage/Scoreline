import { DEFAULT_SETTINGS } from '../../src/features/settings/types';
import { settingsReducer, settingsUpdated } from '../../src/features/settings/settingsSlice';
import { settingsSchema } from '../../src/features/settings/schemas';

describe('settings reducer', () => {
  it('starts with the defaults', () => {
    const state = settingsReducer(undefined, { type: 'unknown' });

    expect(state).toEqual({ showTeamBadges: true, confirmSignOut: true });
    expect(state).toEqual(DEFAULT_SETTINGS);
  });

  it('changes only the setting in the payload', () => {
    const state = settingsReducer(DEFAULT_SETTINGS, settingsUpdated({ showTeamBadges: false }));

    expect(state.showTeamBadges).toBe(false);
    expect(state.confirmSignOut).toBe(true);
  });

  it('ignores keys that are not set in the payload', () => {
    const state = settingsReducer(
      { showTeamBadges: false, confirmSignOut: false },
      settingsUpdated({ confirmSignOut: true }),
    );

    expect(state).toEqual({ showTeamBadges: false, confirmSignOut: true });
  });
});

describe('settingsSchema', () => {
  it('accepts a valid saved value', () => {
    expect(settingsSchema.safeParse({ showTeamBadges: false, confirmSignOut: true }).success).toBe(true);
  });

  it('rejects values that are not booleans', () => {
    expect(settingsSchema.safeParse({ showTeamBadges: 'yes', confirmSignOut: true }).success).toBe(false);
  });

  it('rejects a saved value with a missing setting', () => {
    expect(settingsSchema.safeParse({ showTeamBadges: true }).success).toBe(false);
  });
});
