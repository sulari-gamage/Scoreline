/**
 * TheSportsDB serves smaller copies of its images when a size is added to the
 * end of the link: /tiny (about 50 px), /small (about 250 px) and /medium
 * (about 500 px). The originals are often 120–300 KB, so asking for the size a
 * screen actually shows cuts image data by about two thirds.
 */
export type ImageSize = 'tiny' | 'small' | 'medium';

const SPORTSDB_MEDIA = /^https:\/\/([a-z0-9-]+\.)*thesportsdb\.com\/images\/media\//i;
const HAS_SIZE = /\/(tiny|small|medium|large)$/i;

/**
 * Returns the link for a smaller copy of a TheSportsDB image. Links from other
 * sites, and links that already name a size, are returned unchanged.
 */
export function sizedImageUrl(url: string | undefined, size: ImageSize): string | undefined {
  if (!url || !SPORTSDB_MEDIA.test(url) || HAS_SIZE.test(url)) {
    return url;
  }
  return `${url}/${size}`;
}
