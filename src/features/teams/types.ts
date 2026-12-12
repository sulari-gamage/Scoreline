/** A team in the app's own shape, independent of the external API's field names. */
export interface Team {
  id: string;
  name: string;
  league: string;
  country?: string;
  stadium?: string;
  description?: string;
  badgeUrl?: string;
}
