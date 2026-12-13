import {
  emptyFavourites,
  favouriteAdded,
  favouritesReducer,
  leagueFavouriteAdded,
  leagueFavouriteRemoved,
  playerFavouriteAdded,
  playerFavouriteRemoved,
} from '../../src/features/favourites/favouritesSlice';
import {
  favouriteLeaguesFileSchema,
  favouritePlayersFileSchema,
} from '../../src/features/favourites/schemas';
import type { SavedPlayer } from '../../src/features/favourites/types';

const SAVED_AT = '2026-12-13T10:00:00.000Z';
const saka: SavedPlayer = { id: '34145937', name: 'Bukayo Saka', team: 'Arsenal', position: 'Right Winger' };

describe('league and player favourites', () => {
  it('saves a league under leagues only', () => {
    const state = favouritesReducer(emptyFavourites, leagueFavouriteAdded({ leagueId: 'nba', savedAt: SAVED_AT }));

    expect(state.leagues.nba).toEqual({ leagueId: 'nba', savedAt: SAVED_AT });
    expect(state.teams).toEqual({});
    expect(state.players).toEqual({});
  });

  it('saves a player under players only', () => {
    const state = favouritesReducer(emptyFavourites, playerFavouriteAdded({ player: saka, savedAt: SAVED_AT }));

    expect(state.players[saka.id]).toEqual({ player: saka, savedAt: SAVED_AT });
    expect(state.teams).toEqual({});
    expect(state.leagues).toEqual({});
  });

  it('removes a league or player without touching the other lists', () => {
    let state = favouritesReducer(
      emptyFavourites,
      favouriteAdded({ team: { id: '133604', name: 'Arsenal', league: 'EPL' }, savedAt: SAVED_AT }),
    );
    state = favouritesReducer(state, leagueFavouriteAdded({ leagueId: 'ipl', savedAt: SAVED_AT }));
    state = favouritesReducer(state, playerFavouriteAdded({ player: saka, savedAt: SAVED_AT }));

    state = favouritesReducer(state, leagueFavouriteRemoved('ipl'));
    state = favouritesReducer(state, playerFavouriteRemoved(saka.id));

    expect(state.leagues).toEqual({});
    expect(state.players).toEqual({});
    expect(Object.keys(state.teams)).toEqual(['133604']);
  });

  it('does not overwrite a league or player that is already saved', () => {
    let state = favouritesReducer(emptyFavourites, leagueFavouriteAdded({ leagueId: 'nba', savedAt: SAVED_AT }));
    state = favouritesReducer(state, leagueFavouriteAdded({ leagueId: 'nba', savedAt: '2030-01-01T00:00:00.000Z' }));
    state = favouritesReducer(state, playerFavouriteAdded({ player: saka, savedAt: SAVED_AT }));
    state = favouritesReducer(
      state,
      playerFavouriteAdded({ player: { ...saka, name: 'Changed' }, savedAt: '2030-01-01T00:00:00.000Z' }),
    );

    expect(state.leagues.nba.savedAt).toBe(SAVED_AT);
    expect(state.players[saka.id].player.name).toBe('Bukayo Saka');
  });
});

describe('stored league and player favourites', () => {
  it('rejects a league the app does not know', () => {
    const result = favouriteLeaguesFileSchema.safeParse({ mls: { leagueId: 'mls', savedAt: SAVED_AT } });
    expect(result.success).toBe(false);
  });

  it('rejects a saved player photo that is not HTTPS', () => {
    const result = favouritePlayersFileSchema.safeParse({
      '1': { player: { id: '1', name: 'Test', imageUrl: 'http://example.com/a.png' }, savedAt: SAVED_AT },
    });
    expect(result.success).toBe(false);
  });

  it('accepts a valid saved player', () => {
    const result = favouritePlayersFileSchema.safeParse({ [saka.id]: { player: saka, savedAt: SAVED_AT } });
    expect(result.success).toBe(true);
  });
});
