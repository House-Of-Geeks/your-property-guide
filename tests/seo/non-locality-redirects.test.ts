// Postal delivery names (src/lib/non-localities.ts) answer one 308 to the real
// suburb, with or without a trailing slash, on the profile and on every
// sub-page. Next's own trailing-slash redirect used to run first, so
// /suburbs/browns-plains-bc-qld-4118/ went to /suburbs/browns-plains-bc-qld-4118
// and only then to Browns Plains. The rules are matched here the way Next
// matches them at runtime (as in tests/seo/portal-redirects.test.ts), in
// config order, first match wins.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { prepareDestination } from "next/dist/shared/lib/router/utils/prepare-destination";
import prebuild from "@/lib/data/prebuild-suburbs.json";
import { NON_LOCALITY_SLUGS, isNonLocalitySlug, nonLocalityBySlug } from "@/lib/non-localities";
import nextConfig from "../../next.config";

type Redirect = Awaited<ReturnType<NonNullable<typeof nextConfig.redirects>>>[number];

let rules: Redirect[] | null = null;
async function redirects(): Promise<Redirect[]> {
  rules ??= await nextConfig.redirects!();
  return rules;
}

/** The first rule a request path matches and where it sends it, or null when the filesystem serves it. */
async function resolve(pathname: string): Promise<{ source: string; status: 307 | 308; location: string } | null> {
  for (const r of await redirects()) {
    const params = getPathMatch(r.source, { strict: true, removeUnnamedParams: true })(pathname);
    if (!params) continue;
    const { parsedDestination } = prepareDestination({
      appendParamsToQuery: false,
      destination: r.destination,
      params,
      query: {},
    });
    const permanent = "permanent" in r ? r.permanent : r.statusCode === 308;
    return { source: r.source, status: permanent ? 308 : 307, location: parsedDestination.pathname ?? "" };
  }
  return null;
}

/** Each entry with the sub-pages checked on it. */
const ENTRIES: [slug: string, parent: string, subpages: string[]][] = [
  ["browns-plains-bc-qld-4118", "browns-plains-qld-4118", ["schools", "rental-market"]],
  ["loganholme-bc-qld-4129", "loganholme-qld-4129", ["schools"]],
  ["caboolture-bc-qld-4510", "caboolture-qld-4510", ["rental-market"]],
  ["nerang-dc-qld-4211", "nerang-qld-4211", ["schools"]],
  ["belconnen-dc-act-2617", "belconnen-act-2617", ["rental-market"]],
  ["cairns-mc-qld-4870", "cairns-qld-4870", ["schools"]],
];

describe("a delivery name lands on its suburb in one hop", () => {
  it("the parents are the ones in the generated list", () => {
    for (const [slug, parent] of ENTRIES) expect(nonLocalityBySlug(slug)?.parent, slug).toBe(parent);
  });

  for (const [slug, parent, subpages] of ENTRIES) {
    const cases: [string, string][] = [
      [`/suburbs/${slug}`, `/suburbs/${parent}`],
      [`/suburbs/${slug}/`, `/suburbs/${parent}`],
      ...subpages.flatMap((sub): [string, string][] => [
        [`/suburbs/${slug}/${sub}`, `/suburbs/${parent}/${sub}`],
        [`/suburbs/${slug}/${sub}/`, `/suburbs/${parent}/${sub}`],
      ]),
    ];
    for (const [from, to] of cases) {
      it(`${from} -> ${to}`, async () => {
        const hop = await resolve(from);
        expect(hop, from).not.toBeNull();
        // matched by the entry's own rule, not the generic slash strip
        expect(hop!.source.startsWith(`/suburbs/${slug}`), hop!.source).toBe(true);
        expect(hop!.status).toBe(308);
        expect(hop!.location).toBe(to);
        expect(hop!.location).not.toContain(slug);
        // and nothing further: the parent page is served
        expect(await resolve(hop!.location), hop!.location).toBeNull();
      });
    }
  }

  it("every rule is a 308, none a 301", async () => {
    for (const r of (await redirects()).filter((x) => x.source.startsWith("/suburbs/") || x.source === "/:path+/")) {
      expect("permanent" in r && r.permanent, r.source).toBe(true);
      expect("statusCode" in r, r.source).toBe(false);
    }
  });
});

describe("every other address still loses its trailing slash", () => {
  it("in one 308, as Next's built-in redirect did", async () => {
    expect(nextConfig.skipTrailingSlashRedirect).toBe(true);
    for (const [from, to] of [
      ["/suburbs/browns-plains-qld-4118/", "/suburbs/browns-plains-qld-4118"],
      ["/suburbs/browns-plains-qld-4118/schools/", "/suburbs/browns-plains-qld-4118/schools"],
      ["/guides/", "/guides"],
      ["/postcodes/4118/", "/postcodes/4118"],
      ["/blog/some-post/", "/blog/some-post"],
    ]) {
      expect(await resolve(from), from).toEqual({ source: "/:path+/", status: 308, location: to });
    }
    expect(await resolve("/")).toBeNull();
    expect(await resolve("/suburbs/browns-plains-qld-4118")).toBeNull();
  });
});

describe("lists that must not send a crawler to a redirect", () => {
  it("the post-deploy warm list carries no delivery name", () => {
    expect(prebuild.slugs.filter((s) => isNonLocalitySlug(s))).toEqual([]);
    const set = new Set(NON_LOCALITY_SLUGS);
    expect(prebuild.slugs.filter((s) => set.has(s))).toEqual([]);
  });
  it("warm.mjs skips them even if the list carries them again", () => {
    const src = fs.readFileSync("scripts/seo/warm.mjs", "utf8");
    expect(src).toContain('"non-localities.json"');
    expect(src).toContain("[...notPlaces.entries, ...notPlaces.hidden]");
    expect(src).toContain("list.slugs.filter((s) => !isNonLocalitySlug(s)).slice(0, COUNT)");
  });
  it("nearby suburbs drop them before taking the six nearest", () => {
    const src = fs.readFileSync("scripts/sync/sources/nearby-suburbs.ts", "utf8");
    const filtered = src.indexOf("!isNonLocalitySlug(t.slug)");
    expect(filtered).toBeGreaterThan(0);
    expect(filtered).toBeLessThan(src.indexOf(".slice(0, MAX_NEARBY)"));
  });
  it("the suburb sitemaps still list localities only", () => {
    const service = fs.readFileSync("src/lib/services/suburb-service.ts", "utf8");
    const body = (name: string) => {
      const start = service.indexOf(`export async function ${name}(`);
      expect(start, name).toBeGreaterThan(0);
      const end = service.indexOf("\nexport ", start + 1);
      return service.slice(start, end < 0 ? undefined : end);
    };
    expect(body("getIndexableSuburbSlugsWithDates")).toContain("...LOCALITIES_ONLY");
    expect(body("getIndexableSuburbProfilesWithDates")).toContain("where: LOCALITIES_ONLY");
    const sitemapData = fs.readFileSync("src/lib/sitemap-data.ts", "utf8");
    expect(sitemapData).toContain("getIndexableSuburbSlugsWithDates()");
    expect(sitemapData).toContain("getIndexableSuburbProfilesWithDates()");
  });
});
