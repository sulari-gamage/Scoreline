/** Trims text, collapses whitespace and turns empty values into undefined. */
export function cleanText(value: string | null | undefined): string | undefined {
  const trimmed = value?.replace(/\s+/g, ' ').trim() ?? '';
  return trimmed.length > 0 ? trimmed : undefined;
}
