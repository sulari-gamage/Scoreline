import { parsePlayers, parseSinglePlayer } from '../../src/features/teams/playerSchemas';
import { parseTeams } from '../../src/features/teams/schemas';

describe('parsePlayers', () => {
  it('reads the player details the app shows', () => {
    const [player] = parsePlayers({
      player: [
        {
          idPlayer: '34170133',
          strPlayer: '  Alexis   Mac Allister ',
          strPosition: 'Central Midfield',
          strNumber: 10,
          dateBorn: '1998-12-24',
          strThumb: 'https://example.com/player.jpg',
        },
      ],
    });

    expect(player.name).toBe('Alexis Mac Allister');
    expect(player.number).toBe('10');
    expect(player.position).toBe('Central Midfield');
    expect(player.imageUrl).toBe('https://example.com/player.jpg');
  });

  it('drops an image that is not HTTPS', () => {
    const [player] = parsePlayers({
      player: [{ idPlayer: '1', strPlayer: 'Test', strThumb: 'http://example.com/a.jpg' }],
    });

    expect(player.imageUrl).toBeUndefined();
  });

  it('skips entries without a name and keeps the rest', () => {
    const players = parsePlayers({
      player: [{ idPlayer: '1', strPlayer: '' }, { idPlayer: '2', strPlayer: 'Kept' }],
    });

    expect(players.map((player) => player.name)).toEqual(['Kept']);
  });

  it('returns an empty list for an unexpected payload', () => {
    expect(parsePlayers({ player: null })).toEqual([]);
    expect(parsePlayers(undefined)).toEqual([]);
  });
});

describe('parseSinglePlayer', () => {
  it('reads the player from the "players" envelope', () => {
    const player = parseSinglePlayer({
      players: [{ idPlayer: '34145937', strPlayer: 'Mario Balotelli', strNationality: 'Italy' }],
    });

    expect(player?.name).toBe('Mario Balotelli');
    expect(player?.nationality).toBe('Italy');
  });

  it('reads the club, birthplace and cutout used by the player page', () => {
    const player = parseSinglePlayer({
      players: [
        {
          idPlayer: '34146370',
          strPlayer: 'Lionel Messi',
          idTeam: '137699',
          strBirthLocation: 'Rosario, Argentina',
          strCutout: 'https://example.com/cutout.png',
        },
      ],
    });

    expect(player?.teamId).toBe('137699');
    expect(player?.birthPlace).toBe('Rosario, Argentina');
    expect(player?.cutoutUrl).toBe('https://example.com/cutout.png');
  });

  it('drops a cutout image that is not HTTPS', () => {
    const player = parseSinglePlayer({
      players: [{ idPlayer: '1', strPlayer: 'Test', strCutout: 'http://example.com/cutout.png' }],
    });

    expect(player?.cutoutUrl).toBeUndefined();
  });

  it('returns null when the player is missing', () => {
    expect(parseSinglePlayer({ players: null })).toBeNull();
    expect(parseSinglePlayer({ player: [{ idPlayer: '1', strPlayer: 'Wrong key' }] })).toBeNull();
  });
});

describe('parseTeams founded year', () => {
  it('does not show the text "null" for a missing year', () => {
    const [team] = parseTeams({
      teams: [{ idTeam: '1', strTeam: 'Team', intFormedYear: null }],
    });

    expect(team.founded).toBeUndefined();
  });

  it('reads a year sent as text', () => {
    const [team] = parseTeams({
      teams: [{ idTeam: '1', strTeam: 'Team', intFormedYear: '1892', strManager: 'Arne Slot' }],
    });

    expect(team.founded).toBe('1892');
    expect(team.manager).toBe('Arne Slot');
  });
});
