import { selectDisplayUser } from '../../src/features/profile/selectors';
import type { RootState } from '../../src/store';

type FakeState = {
  auth: { session: { user: { username: string; firstName: string; lastName: string; email: string } } | null };
  profile: { overrides: { username: string; firstName: string; lastName: string; email: string } | null };
};

function makeState(overrides: FakeState['profile']['overrides']): RootState {
  const state: FakeState = {
    auth: {
      session: {
        user: { username: 'emilys', firstName: 'Emily', lastName: 'Johnson', email: 'old@example.com' },
      },
    },
    profile: { overrides },
  };
  return state as unknown as RootState;
}

describe('selectDisplayUser', () => {
  it('returns the account as-is when nothing was edited', () => {
    expect(selectDisplayUser(makeState(null))?.firstName).toBe('Emily');
  });

  it('applies edits saved for the same username', () => {
    const user = selectDisplayUser(
      makeState({ username: 'emilys', firstName: 'Em', lastName: 'Jo', email: 'new@example.com' }),
    );

    expect(user).toMatchObject({ firstName: 'Em', lastName: 'Jo', email: 'new@example.com' });
  });

  it('ignores edits saved for a different account', () => {
    const user = selectDisplayUser(
      makeState({ username: 'someoneelse', firstName: 'Other', lastName: 'Person', email: 'x@example.com' }),
    );

    expect(user?.firstName).toBe('Emily');
  });
});
