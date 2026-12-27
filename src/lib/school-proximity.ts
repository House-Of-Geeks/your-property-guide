// Which suburbs have a school to list on /suburbs/[slug]/schools. Pure;
// tested in tests/seo/school-proximity.test.ts.
//
// The page lists the schools within 10 km, widening to 20 and then 40 km
// (getNearbySchools in suburb-service). A suburb with none inside 40 km
// renders "We have no school data", so the page answers noindex and the
// sub-page sitemap leaves it out (fix item 42). A suburb without coordinates
// falls back to the schools filed under it, here as on the page.

/** The widest radius the page searches. */
export const MAX_SCHOOL_RADIUS_KM = 40;

const EARTH_RADIUS_KM = 6371;
const KM_PER_DEGREE_LAT = 111.19;
const CELL_DEGREES = 0.5;

export interface SchoolPoint {
  lat: number | null;
  lng: number | null;
  suburbId: string | null;
}

export interface SuburbPoint {
  id: string;
  slug: string;
  lat: number | null;
  lng: number | null;
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const dLat = toRadians(bLat - aLat);
  const dLng = toRadians(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(aLat)) * Math.cos(toRadians(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

const cell = (degrees: number) => Math.floor(degrees / CELL_DEGREES);

/** The slugs of the suburbs whose schools page has at least one school on it. */
export function suburbSlugsWithSchools(suburbs: readonly SuburbPoint[], schools: readonly SchoolPoint[]): string[] {
  // Schools bucketed by half-degree cell, so each suburb is measured against
  // the few near it rather than all of them.
  const grid = new Map<string, { lat: number; lng: number }[]>();
  const filedUnder = new Set<string>();
  for (const s of schools) {
    if (s.suburbId) filedUnder.add(s.suburbId);
    if (s.lat == null || s.lng == null) continue;
    const key = `${cell(s.lat)}:${cell(s.lng)}`;
    const bucket = grid.get(key);
    if (bucket) bucket.push({ lat: s.lat, lng: s.lng });
    else grid.set(key, [{ lat: s.lat, lng: s.lng }]);
  }

  const hasSchool = ({ id, lat, lng }: SuburbPoint): boolean => {
    if (!lat || !lng) return filedUnder.has(id);
    const latSpan = MAX_SCHOOL_RADIUS_KM / KM_PER_DEGREE_LAT;
    const lngSpan = latSpan / Math.max(0.1, Math.cos(toRadians(Math.abs(lat) + latSpan)));
    for (let y = cell(lat - latSpan); y <= cell(lat + latSpan); y++) {
      for (let x = cell(lng - lngSpan); x <= cell(lng + lngSpan); x++) {
        if (grid.get(`${y}:${x}`)?.some((s) => distanceKm(lat, lng, s.lat, s.lng) <= MAX_SCHOOL_RADIUS_KM)) return true;
      }
    }
    return false;
  };

  return suburbs.filter(hasSchool).map((s) => s.slug);
}
