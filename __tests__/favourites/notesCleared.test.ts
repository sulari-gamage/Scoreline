import {
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteNoteAdded,
  favouritesReducer,
  notesCleared,
} from '../../src/features/favourites/favouritesSlice';
import type { FavouritesState } from '../../src/features/favourites/types';

const SAVED_AT = '2026-12-12T10:00:00.000Z';

describe('notesCleared', () => {
  it('removes every note and photo but keeps the saved teams', () => {
    let state: FavouritesState = { teams: {}, leagues: {}, players: {} };
    state = favouritesReducer(
      state,
      favouriteAdded({ team: { id: '1', name: 'Arsenal', league: 'EPL' }, savedAt: SAVED_AT }),
    );
    state = favouritesReducer(
      state,
      favouriteAdded({ team: { id: '2', name: 'Chelsea', league: 'EPL' }, savedAt: SAVED_AT }),
    );
    state = favouritesReducer(
      state,
      favouriteDetailsUpdated({ kind: 'teams', id: '1', photoUri: 'data:image/png;base64,AAAA' }),
    );
    state = favouritesReducer(state, favouriteNoteAdded({ kind: 'teams', id: '1', note: 'Note' }));

    const cleared = favouritesReducer(state, notesCleared());

    expect(Object.keys(cleared.teams).sort()).toEqual(['1', '2']);
    expect(cleared.teams['1'].notes).toBeUndefined();
    expect(cleared.teams['1'].photoUri).toBeUndefined();
    expect(cleared.teams['2'].team.name).toBe('Chelsea');
  });
});
