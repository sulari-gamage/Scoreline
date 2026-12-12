import { isHttpsUrl } from '../../src/utils/url';

describe('isHttpsUrl', () => {
  it('accepts an HTTPS URL', () => {
    expect(isHttpsUrl('https://www.thesportsdb.com/images/badge.png')).toBe(true);
  });

  it('rejects plain HTTP so insecure images are never loaded', () => {
    expect(isHttpsUrl('http://example.com/badge.png')).toBe(false);
  });

  it('rejects empty strings, whitespace and non-string values', () => {
    expect(isHttpsUrl('')).toBe(false);
    expect(isHttpsUrl('https://has space.com')).toBe(false);
    expect(isHttpsUrl(null)).toBe(false);
    expect(isHttpsUrl(42)).toBe(false);
  });
});
