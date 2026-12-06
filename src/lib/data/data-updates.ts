// Hand-curated changelog of significant data refreshes and editorial events.
// Add a new entry at the top of the array when a refresh ships.
//
// Categories:
//   data       , a measurable refresh (price data, schools, hazard, climate)
//   guide      , a new or major-update guide
//   tool       , a new or major-update tool / calculator
//   correction , a correction logged after a reader flagged an issue

export type UpdateKind = "data" | "guide" | "tool" | "correction";

export interface DataUpdate {
  date: string;            // ISO YYYY-MM-DD
  kind: UpdateKind;
  title: string;
  /** Plain-English description of what changed */
  description: string;
  /** Optional link to the affected page or methodology section */
  href?: string;
}

export const DATA_UPDATES: DataUpdate[] = [
  {
    date: "2026-12-07",
    kind: "guide",
    title: "Victorian stamp duty pledge: phasing and land tax added",
    description:
      "The first home buyer stamp duty guide now sets out the Coalition's phasing ($700,000 in 2027-28 to $1 million from 2030-31), the removal of the $10,000 First Home Owner Grant, the land tax threshold plan and a correction that the exemption does not start straight away. Still a pledge, not law.",
    href: "/guides/no-stamp-duty-1-million-victoria-first-home-buyers",
  },
  {
    date: "2026-12-04",
    kind: "guide",
    title: "Cotality November 2026 home values",
    description:
      "National values fell 1.7% in November, the eighth straight monthly decline, and sit 8.5% below their peak. New market update article with city results, sales volumes and auction clearance rates.",
    href: "/guides/cotality-november-2026-home-values-fall-eighth-month",
  },
  {
    date: "2026-12-04",
    kind: "guide",
    title: "Victorian first home buyer stamp duty: pledge, not law",
    description:
      "New guide on the Coalition's pledge to abolish first home buyer stamp duty up to $1 million. The pledge has no start date and is not law; current SRO rules still apply. Stamp duty calculator and first home buyers hub note the pledge.",
    href: "/guides/no-stamp-duty-1-million-victoria-first-home-buyers",
  },
  {
    date: "2026-12-04",
    kind: "data",
    title: "Cash rate tracker: next decision 8 December",
    description:
      "The tracker now shows the next RBA decision on Tuesday 8 December 2026 at 2:30pm AEDT, with a note on October CPI (4.9% headline, 3.8% trimmed mean).",
    href: "/rba-cash-rate",
  },
  {
    date: "2026-11-10",
    kind: "data",
    title: "Cash rate tracker: 4.85% after the November hike",
    description:
      "The RBA raised the cash rate target to 4.85% on 3 November 2026 (effective 4 November), six votes to three. The tracker includes the decision summary and big-four pass-through timing from 13 November.",
    href: "/rba-cash-rate",
  },
  {
    date: "2026-11-10",
    kind: "guide",
    title: "Cotality October 2026 home values and city market refreshes",
    description:
      "National values fell 1.2% in October, the seventh straight monthly decline. New market update article plus Brisbane, Perth and Sydney guides refreshed with October monthly changes.",
    href: "/guides/cotality-october-2026-housing-downturn-seventh-month",
  },
  {
    date: "2026-10-16",
    kind: "data",
    title: "Cash rate tracker updated: 4.60% after the September rise",
    description:
      "The RBA held the cash rate at 4.35% on 11 August and raised it to 4.60% on 29 September, its fourth rise of 2026. The cash rate tracker and our fixed vs variable guide now show both decisions.",
    href: "/rba-cash-rate",
  },
  {
    date: "2026-06-16",
    kind: "data",
    title: "June 2026 RBA decision: cash rate held at 4.35%",
    description:
      "The RBA held the cash rate at 4.35% on 16 June, pausing after three consecutive hikes this year. The cash rate tracker and our news analysis are updated with the decision.",
    href: "/rba-cash-rate",
  },
  {
    date: "2026-05-06",
    kind: "data",
    title: "Live counts dashboard launched",
    description:
      "Live counts of every dataset (suburbs, schools, sales, hazard, climate, agents) now refreshed hourly on /data.",
    href: "/data",
  },
  {
    date: "2026-05-06",
    kind: "guide",
    title: "Glossary expanded to 99 individually-indexed terms",
    description:
      "Each term now has its own page with DefinedTerm schema, a related-guide cross-link, and prev/next navigation.",
    href: "/glossary",
  },
  {
    date: "2026-05-06",
    kind: "tool",
    title: "Find Your Suburb quiz launched",
    description:
      "A 4-question scoring engine that surfaces six suburbs scored against your priorities, budget, and lifestyle stage.",
    href: "/find-your-suburb",
  },
  {
    date: "2026-05-06",
    kind: "tool",
    title: "Compare Suburbs tool launched",
    description:
      "Pick any two Australian suburbs and line them up side by side across price, growth, schools, walkability and risk.",
    href: "/compare",
  },
  {
    date: "2026-04-15",
    kind: "data",
    title: "Q1 2026 median price refresh, 9,400+ suburbs",
    description:
      "Quarterly refresh of state Valuer-General medians and growth across every Australian suburb.",
    href: "/methodology#median-prices",
  },
  {
    date: "2026-04-02",
    kind: "data",
    title: "ACARA 2025 school data import, 9,612 schools",
    description:
      "Annual ACARA school release imported with year ranges, sector, ICSEA, and enrolment figures.",
    href: "/methodology#schools",
  },
  {
    date: "2026-03-25",
    kind: "data",
    title: "March 2026 RBA cash rate decision logged",
    description:
      "Latest cash rate move added to the rate history with commentary on property impact.",
    href: "/rba-cash-rate",
  },
  {
    date: "2026-03-12",
    kind: "data",
    title: "Geoscience Australia flood map refresh, SEQ + Northern Rivers",
    description:
      "Updated flood class data for South-East Queensland and the Northern Rivers region following 2025 events.",
    href: "/methodology#hazard",
  },
  {
    date: "2026-02-20",
    kind: "data",
    title: "ABS demographic refresh on 47 inner-Sydney suburbs",
    description:
      "Refreshed family composition and median age data using the latest ABS Census release.",
    href: "/methodology#demographics",
  },
  {
    date: "2026-02-01",
    kind: "guide",
    title: "Six high-value SEO guides shipped",
    description:
      "How much deposit do you need, cooling-off by state, best Brisbane suburbs for families, house vs apartment, Sydney vs Melbourne, buyer's agent cost.",
    href: "/guides",
  },
  {
    date: "2026-01-15",
    kind: "data",
    title: "Walkability scores re-computed for capital city inner-rings",
    description:
      "OpenStreetMap-derived walk, transit, and bike scores recalculated on inner-ring suburbs after major OSM updates.",
    href: "/methodology#walkability",
  },
];

export function getUpdatesByKind(kind: UpdateKind): DataUpdate[] {
  return DATA_UPDATES.filter((u) => u.kind === kind);
}

export function getRecentUpdates(limit = 5): DataUpdate[] {
  return [...DATA_UPDATES]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}
