import { artists } from "@/lib/artists/artists";
import type { ArtistId, ServiceId } from "./types";

// Centralized demonstration compatibility matrix. Do not infer qualifications
// from artist biographies — edit this record when real studio rosters exist.
export const ARTIST_SERVICE_COMPATIBILITY: Record<ArtistId, readonly ServiceId[]> = {
  marco: ["haircut", "beard-sculpt", "hot-shave"],
  leo: ["haircut", "beard-sculpt"],
  sofia: ["haircut", "hair-colour", "hair-spa", "womens-styling"],
  noah: ["beard-sculpt", "hot-shave", "facial", "hair-spa"],
};

export function isArtistCompatible(artistId: ArtistId, serviceIds: readonly ServiceId[]): boolean {
  if (serviceIds.length === 0) return true;
  const allowed = ARTIST_SERVICE_COMPATIBILITY[artistId];
  return serviceIds.every(id => allowed.includes(id));
}

export function getCompatibleArtists(serviceIds: readonly ServiceId[]) {
  return artists.filter(artist => isArtistCompatible(artist.id, serviceIds));
}

export function getArtistAllowedServices(artistId: ArtistId): readonly ServiceId[] {
  return ARTIST_SERVICE_COMPATIBILITY[artistId];
}
