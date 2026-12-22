import { DEFAULT_OG } from "@/lib/og/defaults";
import type { Metadata } from "next";
import Link from "next/link";
import { TrendingDown, TrendingUp, Minus, ArrowRight, Info } from "lucide-react";
import { BreadcrumbJsonLd, GuideArticleJsonLd } from "@/components/seo";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import {
  BUTTON_PRIMARY,
  Band,
  HeroLead,
  HeroTitle,
  PhotoHero,
  RuleGrid,
  RuleItem,
  SectionHeading,
} from "@/components/premium";

export const metadata: Metadata = {
  title: "RBA Cash Rate History & Property Market Impact",
  description:
    "Track the RBA cash rate history and understand how interest rate changes affect Australian property prices. Updated with each RBA decision.",
  alternates: { canonical: `${SITE_URL}/rba-cash-rate` },
  openGraph: { ...DEFAULT_OG,
    url: `${SITE_URL}/rba-cash-rate`,
    title: `RBA Cash Rate History & Property Market Impact | ${SITE_NAME}`,
    description:
      "Track the RBA cash rate history and understand how interest rate changes affect Australian property prices.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

interface RateEntry {
  date: string;
  rate: number;
  change: number;
  note: string;
}

const rateHistory: RateEntry[] = [
  { date: "2026-12-08", rate: 4.85, change: 0,     note: "Hold" },
  { date: "2026-11-03", rate: 4.85, change: 0.25,  note: "Hike" },
  { date: "2026-09-29", rate: 4.60, change: 0.25,  note: "Hike" },
  { date: "2026-08-11", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2026-06-16", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2026-05-05", rate: 4.35, change: 0.25,  note: "Hike" },
  { date: "2026-03-17", rate: 4.10, change: 0.25,  note: "Hike" },
  { date: "2026-02-03", rate: 3.85, change: 0.25,  note: "Hike" },
  { date: "2025-12-09", rate: 3.60, change: 0,     note: "Hold" },
  { date: "2025-11-04", rate: 3.60, change: 0,     note: "Hold" },
  { date: "2025-09-30", rate: 3.60, change: 0,     note: "Hold" },
  { date: "2025-08-12", rate: 3.60, change: -0.25, note: "Cut" },
  { date: "2025-07-08", rate: 3.85, change: 0,     note: "Hold" },
  { date: "2025-05-20", rate: 3.85, change: -0.25, note: "Cut" },
  { date: "2025-04-01", rate: 4.10, change: 0,     note: "Hold" },
  { date: "2025-02-18", rate: 4.10, change: -0.25, note: "Cut" },
  { date: "2024-12-10", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-11-05", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-09-24", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-08-06", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-06-18", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-05-07", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-03-19", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2024-02-06", rate: 4.35, change: 0,     note: "Hold" },
  { date: "2023-11-07", rate: 4.35, change: 0.25,  note: "Hike" },
  { date: "2023-09-05", rate: 4.10, change: 0,     note: "Hold" },
  { date: "2023-07-04", rate: 4.10, change: 0,     note: "Hold" },
  { date: "2023-06-06", rate: 4.10, change: 0.25,  note: "Hike" },
  { date: "2023-05-02", rate: 3.85, change: 0.25,  note: "Hike" },
  { date: "2023-04-04", rate: 3.60, change: 0,     note: "Hold" },
  { date: "2023-03-07", rate: 3.60, change: 0.25,  note: "Hike" },
  { date: "2023-02-07", rate: 3.35, change: 0.25,  note: "Hike" },
  { date: "2022-12-06", rate: 3.10, change: 0.25,  note: "Hike" },
  { date: "2022-11-01", rate: 2.85, change: 0.25,  note: "Hike" },
  { date: "2022-10-04", rate: 2.60, change: 0.25,  note: "Hike" },
  { date: "2022-09-06", rate: 2.35, change: 0.50,  note: "Hike" },
  { date: "2022-08-02", rate: 1.85, change: 0.50,  note: "Hike" },
  { date: "2022-07-05", rate: 1.35, change: 0.50,  note: "Hike" },
  { date: "2022-06-07", rate: 0.85, change: 0.50,  note: "Hike" },
  { date: "2022-05-03", rate: 0.35, change: 0.25,  note: "Hike" },
  { date: "2020-11-03", rate: 0.10, change: -0.15, note: "Cut" },
  { date: "2020-03-19", rate: 0.25, change: -0.25, note: "Emergency Cut" },
  { date: "2020-03-03", rate: 0.50, change: -0.25, note: "Emergency Cut" },
];

const meetings2027 = [
  { dates: "8 and 9 February", decision: "9 February", smp: true },
  { dates: "22 and 23 March", decision: "23 March", smp: false },
  { dates: "3 and 4 May", decision: "4 May", smp: true },
  { dates: "21 and 22 June", decision: "22 June", smp: false },
  { dates: "9 and 10 August", decision: "10 August", smp: true },
  { dates: "27 and 28 September", decision: "28 September", smp: false },
  { dates: "1 and 2 November", decision: "2 November", smp: true },
  { dates: "13 and 14 December", decision: "14 December", smp: false },
];

function formatRateDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function NoteChip({ note }: { note: string }) {
  if (note.includes("Cut") || note.includes("Emergency")) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-green-100 text-green-700">
        <TrendingDown className="w-3 h-3" />
        {note}
      </span>
    );
  }
  if (note === "Hike") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-red-100 text-red-700">
        <TrendingUp className="w-3 h-3" />
        Hike
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-surface-warm text-ink-muted">
      <Minus className="w-3 h-3" />
      Hold
    </span>
  );
}

function ChangeCell({ change }: { change: number }) {
  if (change > 0) {
    return (
      <span className="text-red-600 font-medium">+{change.toFixed(2)}%</span>
    );
  }
  if (change < 0) {
    return (
      <span className="text-green-600 font-medium">{change.toFixed(2)}%</span>
    );
  }
  return <span className="text-ink-subtle">-</span>;
}

export default function RBACashRatePage() {
  const currentRate = rateHistory[0];
  const recentHistory = rateHistory.slice(0, 20);

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "RBA Cash Rate", url: "/rba-cash-rate" }]} />
      <GuideArticleJsonLd
        title={`RBA Cash Rate History & Property Market Impact | ${SITE_NAME}`}
        description="Track the RBA cash rate history and understand how interest rate changes affect Australian property prices. Updated with each RBA decision."
        url="/rba-cash-rate"
        datePublished="2026-01-01"
        dateModified="2026-12-22"
      />

      {/* Hero: the current rate sits beside the H1 on the first screen. */}
      <PhotoHero
        photo="paperwork"
        breadcrumbs={[{ label: "RBA Cash Rate" }]}
        aside={
          <div className="border-t-2 border-ink pt-6">
            <p className="text-sm text-ink-muted mb-1">Current RBA Cash Rate</p>
            <p className="text-7xl sm:text-8xl font-bold text-ink leading-none tracking-[-0.04em] mb-3">
              {currentRate.rate.toFixed(2)}%
            </p>
            <p className="text-base text-ink-muted">
              As of {formatRateDate(currentRate.date)}, {currentRate.note}
            </p>
            <p className="mt-5 flex items-start gap-2 border-t border-line pt-5 text-sm text-ink-muted">
              <Minus className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              Held at 4.85% on 8 December 2026, a unanimous decision at the final meeting of 2026
            </p>
            <p className="mt-4 text-base font-semibold text-ink">
              Next decision: Tuesday 9 February 2027, 2:30pm AEDT
            </p>
            <p className="mt-4 text-sm text-ink-muted">
              Unemployment (seasonally adjusted, November 2026):{" "}
              <strong className="text-ink">4.8%</strong>
            </p>
            <Link
              href="#december-2026-decision"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
            >
              Read the December 2026 decision summary
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        }
      >
        <HeroTitle>
          RBA Cash Rate History &amp; Property Market Impact
        </HeroTitle>
        <HeroLead>
          Track every Reserve Bank of Australia cash rate decision and understand how interest
          rate changes flow through to Australian property prices.
        </HeroLead>
      </PhotoHero>

      {/* Rate history table */}
      <Band spacing="compact">
        <div className="max-w-4xl">
          <SectionHeading size="md" title="Rate Decision History" />
          <div className="mt-8 bg-white rounded-xl border border-line overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-warm text-ink-muted text-sm font-medium border-b border-line">
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-right">Cash Rate</th>
                    <th className="px-4 py-3 text-right">Change</th>
                    <th className="px-4 py-3 text-center">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentHistory.map((entry, i) => (
                    <tr
                      key={i}
                      className={`hover:bg-surface-warm transition-colors ${
                        i === 0 ? "bg-surface-warm font-medium" : ""
                      }`}
                    >
                      <td className="px-4 py-3 text-ink">
                        {formatRateDate(entry.date)}
                        {i === 0 && (
                          <span className="ml-2 text-xs bg-ink text-ink-inverse px-1.5 py-0.5 rounded">
                            Latest
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-ink">
                        {entry.rate.toFixed(2)}%
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ChangeCell change={entry.change} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <NoteChip note={entry.note} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-surface-warm border-t border-line text-xs text-ink-muted">
              Showing {recentHistory.length} most recent decisions. Data sourced from the Reserve Bank of Australia.
            </div>
          </div>
        </div>
      </Band>

      <Band tone="quiet" spacing="compact">
        <div className="max-w-3xl" id="december-2026-decision">
          <SectionHeading size="md" title="December 2026 decision summary" />
          <p className="mt-6 text-base text-ink-muted leading-relaxed">
            On <strong>8 December 2026</strong>, the Reserve Bank left the cash rate target unchanged at{" "}
            <strong>4.85%</strong>, in a unanimous decision at its final meeting of 2026. The Board said inflation
            remains elevated and broadly based, and that it is expected to stay above 3% for most of 2027 before
            returning to the top of the 2 to 3% target band in late 2027. It noted that the unemployment rate has risen a
            bit more than expected and is projected to rise further, and that the housing market and related activity
            have weakened significantly.
          </p>
          <p className="mt-4 text-base text-ink-muted leading-relaxed">
            The{" "}
            <a
              href="https://www.rba.gov.au/monetary-policy/rba-board-minutes/2026/2026-12-08.html"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
            >
              December 2026 meeting minutes
            </a>{" "}
            record a unanimous decision to leave the cash rate target unchanged at <strong>4.85%</strong>. Market pricing
            implied no further increases and almost 50 basis points of cuts over 2027, though options pricing still
            included a chance of further rises. Inflation remained well above target; staff November forecasts were for
            inflation to remain above 3% until late 2027. Members said 2027 looks like a challenging policy environment
            and agreed to be ready to adjust in either direction.
          </p>
          <p className="mt-4 text-base text-ink-muted leading-relaxed">
            The next decision is due on <strong>Tuesday 9 February 2027 at 2:30pm AEDT</strong>, alongside the February
            2027 Statement on Monetary Policy, with a media conference at 3:30pm AEDT.
          </p>
          <p className="mt-4 text-base text-ink-muted leading-relaxed">
            <strong>Labour market update:</strong> the ABS reported on 17 December 2026 that the seasonally adjusted
            unemployment rate fell to <strong>4.8%</strong> in November, from <strong>4.9%</strong>. Employment fell by
            42,000 full-time jobs and rose by 60,000 part-time jobs in the month.
          </p>
          <ul className="mt-6 space-y-2 list-disc pl-5 text-base text-ink-muted marker:text-ink-subtle">
            <li>
              <a
                href="https://www.abs.gov.au/media-centre/media-releases/unemployment-rate-falls-48"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                ABS: unemployment rate falls to 4.8%
              </a>{" "}
              (17 December 2026)
            </li>
            <li>
              <a
                href="https://www.rba.gov.au/monetary-policy/rba-board-minutes/2026/2026-12-08.html"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                RBA Board minutes, 8 December 2026 meeting
              </a>{" "}
              (published 22 December 2026)
            </li>
            <li>
              <a
                href="https://www.rba.gov.au/media-releases/2026/mr-26-33.html"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                RBA media release, 8 December 2026
              </a>
            </li>
            <li>
              <a
                href="https://www.rba.gov.au/schedules-events/calendar/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                RBA calendar: minutes, meeting dates and decision times
              </a>
            </li>
          </ul>
          <p className="mt-8 text-sm text-ink-subtle">Last updated 22 December 2026.</p>
        </div>
      </Band>

      <Band tone="quiet" spacing="compact">
        <div className="max-w-3xl" id="november-2026-decision">
          <SectionHeading size="md" title="November 2026 decision summary" />
          <p className="mt-6 text-base text-ink-muted leading-relaxed">
            On <strong>3 November 2026</strong>, the Reserve Bank lifted the cash rate target by 25 basis points to{" "}
            <strong>4.85%</strong>, effective <strong>4 November 2026</strong>. Six Board members voted to hike; three
            voted to hold at 4.60%. Inflation is forecast to remain above 3% for the coming year and to reach the top of
            the 2 to 3% target band only in late 2027, about three quarters later than previously expected. The Board left
            the door open to further tightening if needed.
          </p>
          <p className="mt-4 text-base text-ink-muted leading-relaxed">
            Major lenders are passing on the hike. CBA, NAB, Westpac, ANZ and ING are among those lifting standard
            variable home loan rates by 0.25 percentage points from <strong>Friday 13 November 2026</strong>, according
            to reporting on lender responses after the decision.
          </p>
          <p className="mt-4 text-base text-ink-muted leading-relaxed">
            <strong>Inflation update:</strong> the ABS reported on 25 November 2026 that the CPI rose{" "}
            <strong>4.9%</strong> in the year to October (headline), with trimmed mean inflation at{" "}
            <strong>3.8%</strong>. The Board held the cash rate at 4.85% at its next meeting, on 8 December 2026.
          </p>
          <ul className="mt-6 space-y-2 list-disc pl-5 text-base text-ink-muted marker:text-ink-subtle">
            <li>
              <a
                href="https://www.rba.gov.au/media-releases/2026/mr-26-30.html"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                RBA media release, 3 November 2026
              </a>
            </li>
            <li>
              <a
                href="https://www.savings.com.au/news/rba-hikes-again-here-s-how-the-big-four-responded"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                savings.com.au: how the big four responded
              </a>{" "}
              (updated 5 November 2026)
            </li>
            <li>
              <a
                href="https://www.abs.gov.au/media-centre/media-releases/cpi-rose-49-year-october-2026"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                ABS: CPI rose 4.9% in the year to October 2026
              </a>{" "}
              (25 November 2026)
            </li>
            <li>
              <a
                href="https://www.rba.gov.au/coming-up/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
              >
                RBA: coming up
              </a>{" "}
              (decision and media conference times)
            </li>
          </ul>
        </div>
      </Band>

      {/* Context section */}
      <Band tone="quiet" spacing="compact">
        <SectionHeading size="md" title="How the Cash Rate Affects Property Prices" />
        <RuleGrid columns={2} className="mt-10 max-w-5xl">
          <RuleItem icon={TrendingUp} title="When rates rise">
            <ul className="mt-2 space-y-2 list-disc pl-5 marker:text-ink-subtle">
              <li>
                Mortgage rates increase, making loans more expensive
              </li>
              <li>
                Borrowing capacity falls, buyers qualify for smaller loans
              </li>
              <li>
                Demand weakens as fewer buyers can afford to purchase
              </li>
              <li>
                Property prices face downward pressure
              </li>
            </ul>
          </RuleItem>
          <RuleItem icon={TrendingDown} title="When rates fall">
            <ul className="mt-2 space-y-2 list-disc pl-5 marker:text-ink-subtle">
              <li>
                Mortgage rates fall, reducing the cost of borrowing
              </li>
              <li>
                Borrowing capacity increases, buyers qualify for larger loans
              </li>
              <li>
                More buyers enter the market, increasing competition
              </li>
              <li>
                Property prices typically rise in response
              </li>
            </ul>
          </RuleItem>
        </RuleGrid>
        <p className="mt-12 max-w-3xl border-t border-line pt-6 text-base text-ink-muted leading-relaxed">
          The transmission from the cash rate to mortgage rates is not instantaneous. Banks set
          their own variable and fixed rates, and some lenders pass on cuts faster than others.
          The full impact on property markets typically takes 6 to 18 months to flow through, as
          buyer sentiment, credit availability, and broader economic conditions all play a role.
        </p>
      </Band>

      {/* Impact on borrowing CTA */}
      <Band tone="dark" spacing="compact">
        <div className="max-w-3xl">
          <SectionHeading size="md" title="Impact on Your Borrowing Power" />
          <p className="mt-6 text-lg text-ink-muted leading-relaxed">
            A 0.25% rate change on a $600,000 loan changes monthly repayments by approximately{" "}
            <strong className="text-ink">$90/month</strong>: or around $1,080 per year. Over a full hiking cycle of
            4.25% (May 2022 to November 2023), monthly repayments on a $600,000 loan increased
            by around $1,500/month.
          </p>
          <Link
            href="/borrowing-power-calculator"
            className={`mt-8 ${BUTTON_PRIMARY}`}
          >
            Calculate your borrowing power
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </Band>

      {/* 2026 Meeting dates */}
      <Band spacing="compact">
        <div className="max-w-4xl">
          <SectionHeading size="md" title="2027 RBA Meeting Dates" />
          <div className="mt-8 bg-white rounded-xl border border-line overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-warm text-ink-muted text-sm font-medium border-b border-line">
                    <th className="px-4 py-3 text-left">Meeting Dates</th>
                    <th className="px-4 py-3 text-left">Decision Announced</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {meetings2027.map((m, i) => (
                    <tr key={i} className="hover:bg-surface-warm transition-colors">
                      <td className="px-4 py-3 text-ink">{m.dates} 2027</td>
                      <td className="px-4 py-3 text-ink-muted">{m.decision} 2027{m.smp ? ", with the Statement on Monetary Policy" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-surface-warm border-t border-line flex items-start gap-2 text-xs text-ink-muted">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Decisions are announced at 2:30pm (Sydney time) on the second day of each meeting. The minutes of the
                December 2026 meeting were published on 22 December 2026. Dates are subject to change.
                Always check{" "}
                <a
                  href="https://www.rba.gov.au/schedules-events/calendar/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-ink"
                >
                  the RBA calendar
                </a>{" "}
                for confirmed meeting dates.
              </span>
            </div>
          </div>
        </div>
      </Band>

      {/* Refinance funnel exit. Rate-watchers checking this page after each
          decision are the site's highest-intent refinance audience. */}
      <Band tone="quiet" spacing="compact">
        <div className="max-w-3xl">
          <SectionHeading size="md" title="Is Your Rate Still Competitive?" />
          <p className="mt-6 text-lg text-ink-muted leading-relaxed">
            Every hold or hike widens the gap between the sharpest new-customer rates and
            what existing borrowers pay. A broker can compare your current loan against
            30+ lenders for free.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href="/find-an-expert?intent=refinancing"
              prefetch={false}
              className={BUTTON_PRIMARY}
            >
              Talk to a mortgage broker about your rate
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/refinancing-calculator"
              className="text-base font-semibold text-ink underline underline-offset-4 decoration-line-strong hover:decoration-ink"
            >
              Or estimate your savings first
            </Link>
          </div>

          {/* Disclaimer */}
          <div className="mt-12 flex items-start gap-2 border-t border-line pt-6 text-sm text-ink-subtle">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Cash rate data sourced from the Reserve Bank of Australia. This page is for
              informational purposes only and does not constitute financial advice. Interest rate
              movements affect borrowers differently depending on their loan type, lender, and
              financial circumstances.
            </p>
          </div>
        </div>
      </Band>
    </>
  );
}
