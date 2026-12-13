import {
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteRemoved,
  favouritesReducer,
} from '../../src/features/favourites/favouritesSlice';
import type { FavouritesState } from '../../src/features/favourites/types';
import type { Team } from '../../src/features/teams/types';

const arsenal: Team = { id: '1', name: 'Arsenal', league: 'English Premier League' };
const chelsea: Team = { id: '2', name: 'Chelsea', league: 'English Premier League' };
const SAVED_AT = '2026-12-12T10:00:00.000Z';
const PHOTO = 'data:image/jpeg;base64,AAAA';

const emptyState: FavouritesState = { teams: {}, leagues: {}, players: {} };

describe('favourites reducer', () => {
  it('adds a team with its save time', () => {
    const state = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));

    expect(state.teams['1']).toEqual({ team: arsenal, savedAt: SAVED_AT });
  });

  it('does not duplicate or overwrite a team that is already saved', () => {
    const first = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const second = favouritesReducer(first, favouriteAdded({ team: arsenal, savedAt: '2030-01-01T00:00:00.000Z' }));

    expect(Object.keys(second.teams)).toHaveLength(1);
    expect(second.teams['1'].savedAt).toBe(SAVED_AT);
  });

  it('removes a saved team', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const state = favouritesReducer(withTeam, favouriteRemoved('1'));

    expect(state.teams).toEqual({});
  });

  it('saves a note and photo for a favourite', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const state = favouritesReducer(
      withTeam,
      favouriteDetailsUpdated({ kind: 'teams', id: '1', note: 'Gunners for life', photoUri: PHOTO }),
    );

    expect(state.teams['1'].note).toBe('Gunners for life');
    expect(state.teams['1'].photoUri).toBe(PHOTO);
  });

  it('clears a note or photo when null is sent', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const withDetails = favouritesReducer(
      withTeam,
      favouriteDetailsUpdated({ kind: 'teams', id: '1', note: 'Note', photoUri: PHOTO }),
    );
    const cleared = favouritesReducer(withDetails, favouriteDetailsUpdated({ kind: 'teams', id: '1', note: null, photoUri: null }));

    expect(cleared.teams['1'].note).toBeUndefined();
    expect(cleared.teams['1'].photoUri).toBeUndefined();
  });

  it('leaves a field unchanged when it is not in the payload', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const withNote = favouritesReducer(withTeam, favouriteDetailsUpdated({ kind: 'teams', id: '1', note: 'Keep me' }));
    const withPhoto = favouritesReducer(withNote, favouriteDetailsUpdated({ kind: 'teams', id: '1', photoUri: PHOTO }));

    expect(withPhoto.teams['1'].note).toBe('Keep me');
    expect(withPhoto.teams['1'].photoUri).toBe(PHOTO);
  });

  it('ignores note updates for teams that are not saved', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const state = favouritesReducer(withTeam, favouriteDetailsUpdated({ kind: 'teams', id: '2', note: 'Not saved' }));

    expect(state.teams['2']).toBeUndefined();
    expect(Object.keys(state.teams)).toEqual(['1']);
  });

  it('keeps other saved teams when one is removed', () => {
    let state = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    state = favouritesReducer(state, favouriteAdded({ team: chelsea, savedAt: SAVED_AT }));
    state = favouritesReducer(state, favouriteRemoved('1'));

    expect(Object.keys(state.teams)).toEqual(['2']);
  });
});
