import { favouritesFileSchema } from '../../src/features/favourites/schemas';
import {
  isAllowedPhotoDataUri,
  MAX_NOTE_LENGTH,
  noteSchema,
} from '../../src/features/favourites/validation';

describe('isAllowedPhotoDataUri', () => {
  it('accepts a small JPEG or PNG data URI', () => {
    expect(isAllowedPhotoDataUri('data:image/jpeg;base64,/9j/4AAQSkZJRg==')).toBe(true);
    expect(isAllowedPhotoDataUri('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
  });

  it('rejects other image types such as SVG, which can carry scripts', () => {
    expect(isAllowedPhotoDataUri('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
  });

  it('rejects non-image and non-data values', () => {
    expect(isAllowedPhotoDataUri('data:text/html;base64,PHNjcmlwdD4=')).toBe(false);
    expect(isAllowedPhotoDataUri('https://example.com/photo.jpg')).toBe(false);
  });

  it('rejects photos that are too large to store', () => {
    const oversized = `data:image/png;base64,${'A'.repeat(1_000_001)}`;

    expect(isAllowedPhotoDataUri(oversized)).toBe(false);
  });
});

describe('noteSchema', () => {
  it('trims surrounding spaces', () => {
    expect(noteSchema.parse('   Gunners for life  ')).toBe('Gunners for life');
  });

  it('accepts a note at the length limit', () => {
    expect(noteSchema.safeParse('a'.repeat(MAX_NOTE_LENGTH)).success).toBe(true);
  });

  it('rejects a note one character over the limit', () => {
    const result = noteSchema.safeParse('a'.repeat(MAX_NOTE_LENGTH + 1));

    expect(result.success).toBe(false);
  });
});

describe('favouritesFileSchema', () => {
  it('discards stored entries with an unsafe photo', () => {
    const result = favouritesFileSchema.safeParse({
      '1': {
        team: { id: '1', name: 'Arsenal', league: 'EPL' },
        savedAt: '2026-12-12T10:00:00.000Z',
        photoUri: 'data:image/svg+xml;base64,PHN2Zz4=',
      },
    });

    expect(result.success).toBe(false);
  });

  it('accepts a valid stored entry with notes and a photo', () => {
    const result = favouritesFileSchema.safeParse({
      '1': {
        team: { id: '1', name: 'Arsenal', league: 'EPL' },
        savedAt: '2026-12-12T10:00:00.000Z',
        notes: ['Gunners for life', 'Saw them live'],
        photoUri: 'data:image/png;base64,iVBORw0KGgo=',
      },
    });

    expect(result.success).toBe(true);
  });

  it('moves a note saved by an earlier version into the notes list', () => {
    const result = favouritesFileSchema.safeParse({
      '1': {
        team: { id: '1', name: 'Arsenal', league: 'EPL' },
        savedAt: '2026-12-12T10:00:00.000Z',
        note: 'Gunners for life',
      },
    });

    expect(result.success && result.data['1'].notes).toEqual(['Gunners for life']);
  });
});
