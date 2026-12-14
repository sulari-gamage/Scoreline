import {
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteNoteAdded,
  favouriteNoteRemoved,
  favouriteRemoved,
  favouritesReducer,
} from '../../src/features/favourites/favouritesSlice';
import { MAX_NOTES } from '../../src/features/favourites/validation';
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

  it('adds notes in order and a photo for a favourite', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    let state = favouritesReducer(withTeam, favouriteNoteAdded({ kind: 'teams', id: '1', note: 'Gunners for life' }));
    state = favouritesReducer(state, favouriteNoteAdded({ kind: 'teams', id: '1', note: 'Saw them live' }));
    state = favouritesReducer(state, favouriteDetailsUpdated({ kind: 'teams', id: '1', photoUri: PHOTO }));

    expect(state.teams['1'].notes).toEqual(['Gunners for life', 'Saw them live']);
    expect(state.teams['1'].photoUri).toBe(PHOTO);
  });

  it('deletes one note, and drops the list when the last note goes', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    let state = favouritesReducer(withTeam, favouriteNoteAdded({ kind: 'teams', id: '1', note: 'A' }));
    state = favouritesReducer(state, favouriteNoteAdded({ kind: 'teams', id: '1', note: 'B' }));

    state = favouritesReducer(state, favouriteNoteRemoved({ kind: 'teams', id: '1', index: 0 }));
    expect(state.teams['1'].notes).toEqual(['B']);

    state = favouritesReducer(state, favouriteNoteRemoved({ kind: 'teams', id: '1', index: 0 }));
    expect(state.teams['1'].notes).toBeUndefined();
  });

  it('stops adding notes when the list is full', () => {
    let state = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    for (let n = 0; n < MAX_NOTES + 1; n += 1) {
      state = favouritesReducer(state, favouriteNoteAdded({ kind: 'teams', id: '1', note: `Note ${n}` }));
    }

    expect(state.teams['1'].notes).toHaveLength(MAX_NOTES);
  });

  it('removes the photo when null is sent and keeps the notes', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    let state = favouritesReducer(withTeam, favouriteNoteAdded({ kind: 'teams', id: '1', note: 'Keep me' }));
    state = favouritesReducer(state, favouriteDetailsUpdated({ kind: 'teams', id: '1', photoUri: PHOTO }));
    state = favouritesReducer(state, favouriteDetailsUpdated({ kind: 'teams', id: '1', photoUri: null }));

    expect(state.teams['1'].notes).toEqual(['Keep me']);
    expect(state.teams['1'].photoUri).toBeUndefined();
  });

  it('ignores notes for teams that are not saved', () => {
    const withTeam = favouritesReducer(emptyState, favouriteAdded({ team: arsenal, savedAt: SAVED_AT }));
    const state = favouritesReducer(withTeam, favouriteNoteAdded({ kind: 'teams', id: '2', note: 'Not saved' }));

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
