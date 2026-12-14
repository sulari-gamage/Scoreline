import {
  emptyFavourites,
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteNoteAdded,
  favouriteNoteRemoved,
  favouritesReducer,
  leagueFavouriteAdded,
  leagueFavouriteRemoved,
  notesCleared,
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

const PHOTO = 'data:image/png;base64,AAAA';

describe('notes and photos on league and player favourites', () => {
  const saved = [
    leagueFavouriteAdded({ leagueId: 'ipl', savedAt: SAVED_AT }),
    playerFavouriteAdded({ player: saka, savedAt: SAVED_AT }),
  ].reduce(favouritesReducer, emptyFavourites);

  it('adds and removes notes and a photo on a league and a player', () => {
    let state = favouritesReducer(saved, favouriteNoteAdded({ kind: 'leagues', id: 'ipl', note: 'Finals night' }));
    state = favouritesReducer(state, favouriteDetailsUpdated({ kind: 'leagues', id: 'ipl', photoUri: PHOTO }));
    state = favouritesReducer(state, favouriteNoteAdded({ kind: 'players', id: saka.id, note: 'Star man' }));
    state = favouritesReducer(state, favouriteNoteAdded({ kind: 'players', id: saka.id, note: 'Captain one day' }));

    expect(state.leagues.ipl).toMatchObject({ notes: ['Finals night'], photoUri: PHOTO });
    expect(state.players[saka.id].notes).toEqual(['Star man', 'Captain one day']);

    state = favouritesReducer(state, favouriteNoteRemoved({ kind: 'leagues', id: 'ipl', index: 0 }));
    state = favouritesReducer(state, favouriteDetailsUpdated({ kind: 'leagues', id: 'ipl', photoUri: null }));
    expect(state.leagues.ipl.notes).toBeUndefined();
    expect(state.leagues.ipl.photoUri).toBeUndefined();
  });

  it('ignores notes for items that are not saved, and keeps kinds apart', () => {
    const state = favouritesReducer(saved, favouriteNoteAdded({ kind: 'leagues', id: 'nba', note: 'Not saved' }));
    const wrongKind = favouritesReducer(saved, favouriteNoteAdded({ kind: 'teams', id: saka.id, note: 'Wrong list' }));

    expect(state).toEqual(saved);
    expect(wrongKind).toEqual(saved);
  });

  it('clears notes and photos of every kind but keeps the favourites', () => {
    let state = favouritesReducer(saved, favouriteNoteAdded({ kind: 'leagues', id: 'ipl', note: 'A' }));
    state = favouritesReducer(state, favouriteDetailsUpdated({ kind: 'players', id: saka.id, photoUri: PHOTO }));
    const cleared = favouritesReducer(state, notesCleared());

    expect(cleared).toEqual(saved);
  });

  it('accepts stored league and player notes, and rejects an over-long note or a bad photo', () => {
    expect(favouriteLeaguesFileSchema.safeParse({ ipl: { leagueId: 'ipl', savedAt: SAVED_AT, notes: ['Hi'], photoUri: PHOTO } }).success).toBe(true);
    expect(favouriteLeaguesFileSchema.safeParse({ ipl: { leagueId: 'ipl', savedAt: SAVED_AT, notes: ['x'.repeat(281)] } }).success).toBe(false);
    expect(
      favouritePlayersFileSchema.safeParse({ [saka.id]: { player: saka, savedAt: SAVED_AT, photoUri: 'data:image/gif;base64,AAAA' } }).success,
    ).toBe(false);
  });
});
