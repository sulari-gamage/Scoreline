import { sizedImageUrl } from '../../src/utils/imageSize';

const BADGE = 'https://r2.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png';

describe('sizedImageUrl', () => {
  it('asks TheSportsDB for a smaller copy of the image', () => {
    expect(sizedImageUrl(BADGE, 'small')).toBe(`${BADGE}/small`);
    expect(sizedImageUrl('https://www.thesportsdb.com/images/media/player/cutout/a.png', 'medium')).toBe(
      'https://www.thesportsdb.com/images/media/player/cutout/a.png/medium',
    );
  });

  it('keeps a size the API already chose', () => {
    expect(sizedImageUrl(`${BADGE}/tiny`, 'small')).toBe(`${BADGE}/tiny`);
  });

  it('leaves links from other sites, and missing links, unchanged', () => {
    expect(sizedImageUrl('https://example.com/images/media/logo.png', 'small')).toBe(
      'https://example.com/images/media/logo.png',
    );
    expect(sizedImageUrl('https://thesportsdb.com.evil.example/images/media/x.png', 'small')).toBe(
      'https://thesportsdb.com.evil.example/images/media/x.png',
    );
    expect(sizedImageUrl(undefined, 'small')).toBeUndefined();
  });
});
