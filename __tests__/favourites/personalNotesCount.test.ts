import {
  emptyFavourites,
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteNoteAdded,
  favouritesReducer,
  leagueFavouriteAdded,
  playerFavouriteAdded,
} from '../../src/features/favourites/favouritesSlice';
import { selectPersonalNotesCount } from '../../src/features/favourites/selectors';
import type { FavouritesState } from '../../src/features/favourites/types';
import type { RootState } from '../../src/store';

const SAVED_AT = '2026-12-14T10:00:00.000Z';

const asRoot = (favourites: FavouritesState) => ({ favourites } as unknown as RootState);

function savedLeagueTeamAndPlayer(): FavouritesState {
  let state = favouritesReducer(emptyFavourites, leagueFavouriteAdded({ leagueId: 'nba', savedAt: SAVED_AT }));
  state = favouritesReducer(
    state,
    favouriteAdded({ team: { id: '1', name: 'Arsenal', league: 'EPL' }, savedAt: SAVED_AT }),
  );
  return favouritesReducer(
    state,
    playerFavouriteAdded({
      player: { id: '9', name: 'Bukayo Saka', team: 'Arsenal', position: 'Right Winger' },
      savedAt: SAVED_AT,
    }),
  );
}

describe('selectPersonalNotesCount', () => {
  it('is zero when nothing has a note or photo', () => {
    expect(selectPersonalNotesCount(asRoot(savedLeagueTeamAndPlayer()))).toBe(0);
  });

  it('counts notes and photos on leagues and players, not only teams', () => {
    let state = savedLeagueTeamAndPlayer();
    state = favouritesReducer(state, favouriteNoteAdded({ kind: 'leagues', id: 'nba', note: 'Love it' }));
    state = favouritesReducer(
      state,
      favouriteDetailsUpdated({ kind: 'players', id: '9', photoUri: 'data:image/png;base64,AAAA' }),
    );

    expect(selectPersonalNotesCount(asRoot(state))).toBe(2);
  });
});
