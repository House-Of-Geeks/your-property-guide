import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { distanceKm, suburbSlugsWithSchools, MAX_SCHOOL_RADIUS_KM } from "@/lib/school-proximity";

const gunning = { id: "g", slug: "gunning-nsw-2581", lat: -34.783, lng: 149.267 };

describe("suburbs with a school to list", () => {
  it("measures distance", () => {
    // Sydney to Melbourne, about 713 km.
    expect(distanceKm(-33.8688, 151.2093, -37.8136, 144.9631)).toBeCloseTo(713, -1);
  });

  it("keeps a suburb with a school inside the widest radius and drops one without", () => {
    const north = (km: number) => ({ lat: gunning.lat + km / 111.19, lng: gunning.lng, suburbId: null });
    expect(suburbSlugsWithSchools([gunning], [north(39)])).toEqual([gunning.slug]);
    expect(suburbSlugsWithSchools([gunning], [north(41)])).toEqual([]);
    expect(suburbSlugsWithSchools([gunning], [])).toEqual([]);
  });

  it("agrees with a plain search over every school, across the country", () => {
    let seed = 42;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const point = () => ({ lat: -43 + rand() * 32, lng: 114 + rand() * 39 });
    const schools = Array.from({ length: 1500 }, () => ({ ...point(), suburbId: null }));
    const suburbs = Array.from({ length: 1500 }, (_, i) => ({ id: `${i}`, slug: `s${i}`, ...point() }));
    const plain = suburbs
      .filter((b) => schools.some((s) => distanceKm(b.lat, b.lng, s.lat, s.lng) <= MAX_SCHOOL_RADIUS_KM))
      .map((b) => b.slug);
    expect(plain.length).toBeGreaterThan(100);
    expect(plain.length).toBeLessThan(1400);
    expect(suburbSlugsWithSchools(suburbs, schools)).toEqual(plain);
  });

  it("falls back to the schools filed under a suburb that has no coordinates", () => {
    const unplaced = { id: "u", slug: "unplaced", lat: null, lng: null };
    expect(suburbSlugsWithSchools([unplaced], [{ lat: null, lng: null, suburbId: "u" }])).toEqual(["unplaced"]);
    expect(suburbSlugsWithSchools([unplaced], [{ lat: -34, lng: 149, suburbId: "other" }])).toEqual([]);
  });

  it("uses the widest radius the page searches", () => {
    const service = readFileSync("src/lib/services/suburb-service.ts", "utf8");
    expect(service).toContain(`for (const radiusKm of [10, 20, ${MAX_SCHOOL_RADIUS_KM}])`);
  });

  it("the page answers noindex, follow when it has no school", () => {
    const page = readFileSync("src/app/(marketing)/suburbs/[slug]/schools/page.tsx", "utf8");
    expect(page).toMatch(/robots: schools\.length === 0 \? \{ index: false, follow: true \} : undefined/);
  });
});
