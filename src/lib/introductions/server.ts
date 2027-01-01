// The introduction path, server side (Oct 2026). One request can ask for one
// or two introductions (a selling agent, a buyer's agent); each becomes its
// own Lead row (kind "introduction") with its own permission, decision,
// delivery outcome and events. Called by /api/introductions.
//
// Order of work:
//   1. Duplicates: the form's requestKey, then the same email asking for the
//      same service in the last 30 minutes, return the first request's
//      outcome instead of making (and delivering) a second.
//   2. Decide (rules.ts), save, deliver where allowed, and record what really
//      happened (LeadEvent). Status "sent" only on the partner's acceptance.
//   3. Email the team (always) and the person (what happens next, from the
//      real status).

import { randomBytes, randomUUID } from "node:crypto";
import { budgetLabel, buyerTypeLabel } from "./labels";
import { db } from "@/lib/db";
import { ANDY_EMAIL, LEADS_CC_EMAIL } from "@/lib/email";
import { queueAndSendNow } from "@/lib/mail/send";
import { attributionJson, attributionRowsFor, type LeadAttribution } from "@/lib/attribution-server";
import { normalizePhone } from "@/lib/utils/phone";
import type { AustralianState } from "@/lib/utils/stamp-duty";
import type { Journey } from "@/lib/lead-kinds";
import { SERVICES, type BestTime, type ContactMethod, type IntroService } from "@/lib/service-model";
import {
  addressFromSuburbSlug,
  describeSent247,
  sendSent247Lead,
  sent247ApiKey,
  sent247BuyerCampaignId,
  sent247IntroCampaign,
  SENT247_CAMPAIGN_LABELS,
  type RequestContext,
  type Sent247Campaign,
  type Sent247Outcome,
} from "@/lib/sent247";
import { decideIntroduction, outcomeCopy, type IntroStatus, type ProStatus, type Timeframe } from "./rules";
import {
  buildIntroConfirmationHtml,
  buildIntroConfirmationText,
  buildIntroTeamEmailHtml,
  buildIntroTeamEmailText,
  introConfirmationSubject,
  introTeamSubject,
  type IntroEmailContext,
  type IntroEmailOutcome,
} from "@/lib/journey-emails";
import { TIMEFRAME_LABELS } from "@/lib/lead-emails";

export interface IntroRequestInput {
  services: IntroService[];
  consents: Partial<Record<IntroService, boolean>>;
  journey: Journey;
  firstName: string;
  lastName?: string;
  email: string;
  phone: string;
  preferredContact: ContactMethod;
  bestTime?: BestTime;
  state?: AustralianState;
  suburb?: string;
  propertyType?: string;
  timeframe?: Timeframe;
  sellerStatus?: "not-started" | "comparing" | "already-listed";
  buyerStatus?: "not-started" | "comparing" | "already-engaged";
  buyerType?: string;
  budget?: string;
  notes?: string;
  marketingConsent: boolean;
  requestKey: string;
  source?: string;
}

export interface IntroResultItem {
  leadId: string;
  service: IntroService;
  status: IntroStatus;
  headline: string;
  body: string;
  who: string;
}

export interface IntroResult {
  groupId: string;
  duplicate: boolean;
  items: IntroResultItem[];
}

const DUPLICATE_WINDOW_MS = 30 * 60_000;
const BEST_TIME_LABELS: Record<BestTime, string> = { any: "Any time", morning: "Mornings", afternoon: "Afternoons", evening: "After 5pm" };
const BUYER_STATUS_LABELS: Record<string, string> = { "not-started": "Not working with a buyer’s agent", comparing: "Comparing buyer’s agents, not signed" };

/**
 * A buyer's answers as Sent 24/7 custom fields (9 Dec 2026), in place of the
 * guide funnel's, whose lead score and "selling timeframe" don't fit a buyer.
 * The timing, buyer type, budget and note travel in the extra fields.
 */
function buyerCustomFields(input: IntroRequestInput): Record<string, string> {
  const fields: Record<string, string | undefined> = {
    source: input.source,
    lead_type: "buyer",
    suburb: input.suburb,
    state: input.state,
    property_type: input.propertyType,
    buyer_status: input.buyerStatus && (BUYER_STATUS_LABELS[input.buyerStatus] ?? input.buyerStatus),
  };
  return Object.fromEntries(Object.entries(fields).filter((e): e is [string, string] => !!e[1]));
}

/** "bondi-nsw-2026" -> "Bondi, NSW 2026". */
export function suburbLabelFromSlug(slug: string | null | undefined): string | null {
  const a = addressFromSuburbSlug(slug);
  return a ? `${a.city}, ${a.state} ${a.zip}` : null;
}

function itemFrom(row: { id: string; service: string | null; status: string | null; statusReason: string | null; suburb: string | null; preferredContact: string | null }): IntroResultItem {
  const service = (row.service as IntroService) ?? "selling-agent";
  const status = (row.status as IntroStatus) ?? "held";
  const copy = outcomeCopy({
    service,
    status,
    reason: row.statusReason,
    areaLabel: suburbLabelFromSlug(row.suburb),
    contact: (row.preferredContact as ContactMethod) ?? null,
  });
  return { leadId: row.id, service, status, ...copy };
}

const DUP_SELECT = { id: true, service: true, status: true, statusReason: true, suburb: true, preferredContact: true, groupId: true, introConsent: true } as const;
type DupRow = { id: string; service: string | null; status: string | null; statusReason: string | null; suburb: string | null; preferredContact: string | null; groupId: string | null; introConsent?: boolean | null };

/**
 * The part of a request we've already handled. A double submit (the same
 * requestKey) matches in full. A repeat by email within 30 minutes matches
 * only the services asked for again with the same permission answer, so a
 * newly added service or a newly ticked box is handled, not dropped
 * (20 Oct 2026). `fresh` is what's left to process.
 */
async function findDuplicate(input: IntroRequestInput): Promise<{ matched: DupRow[]; fresh: IntroService[] } | null> {
  const keys = input.services.map((s) => `${input.requestKey}:${s}`);
  const byKey: DupRow[] = await db.lead.findMany({ where: { requestKey: { in: keys } }, select: DUP_SELECT });
  let matched: DupRow[];
  if (byKey.length > 0) {
    matched = byKey;
  } else {
    const recent: DupRow[] = await db.lead.findMany({
      where: {
        type: "introduction-request",
        email: input.email.trim().toLowerCase(),
        service: { in: input.services },
        createdAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
      },
      select: DUP_SELECT,
      orderBy: { createdAt: "desc" },
    });
    // The latest row per service, and only when the permission answer is the same.
    matched = input.services
      .map((service) => recent.find((r) => r.service === service))
      .filter((r): r is DupRow => !!r && (r.introConsent ?? false) === (input.consents[r.service as IntroService] === true));
  }
  if (matched.length === 0) return null;
  await db.leadEvent.createMany({
    data: matched.map((r) => ({ leadId: r.id, type: "duplicate-submit", actor: "system", detail: { requestKey: input.requestKey } })),
  });
  const done = new Set(matched.map((r) => r.service));
  return { matched, fresh: byKey.length > 0 ? [] : input.services.filter((s) => !done.has(s)) };
}

const duplicateResult = (rows: DupRow[]): IntroResult => ({ groupId: rows[0].groupId ?? rows[0].id, duplicate: true, items: rows.map(itemFrom) });

async function deliver(
  service: IntroService,
  input: IntroRequestInput,
  leadId: string,
  consentText: string,
  attribution: LeadAttribution,
  ctx: RequestContext,
): Promise<{ status: IntroStatus; reason: string; delivery: string; outcome: Sent247Outcome | null; campaign: Sent247Campaign | null }> {
  // Each service needs its own campaign: Vendor Leads (or Appraisal Leads for
  // an /appraisal, /property-valuation or suburb-page appraisal request, once
  // SENT247_APPRAISAL_CAMPAIGN_ID is set), or
  // Buyer Leads (SENT247_BUYER_CAMPAIGN_ID, unset until it has buyer's agents).
  const apiKey = sent247ApiKey();
  const campaign = sent247IntroCampaign(service, input.source);
  if (!apiKey || !campaign) {
    return {
      status: "held",
      reason: "partner delivery not switched on: team to introduce by hand",
      delivery: describeSent247({ kind: "off" }),
      outcome: null,
      campaign: null,
    };
  }
  const label = SENT247_CAMPAIGN_LABELS[campaign.name];
  const outcome = await sendSent247Lead(apiKey, {
    lead: {
      type: "introduction-request",
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      suburb: input.suburb,
      source: input.source,
      propertyType: input.propertyType,
      sellingTimeframe: input.timeframe,
      agentStatus: service === "selling-agent" ? input.sellerStatus : undefined,
      guideType: service === "buyers-agent" ? "buying" : "selling",
    },
    campaignId: campaign.id,
    referenceId: leadId,
    consentText,
    attribution,
    ctx,
    // Sellers keep the guide funnel's fields, as before.
    customFields: service === "buyers-agent" ? buyerCustomFields(input) : undefined,
    extraFields: {
      service,
      preferred_contact: input.preferredContact,
      ...(input.bestTime ? { best_time: BEST_TIME_LABELS[input.bestTime] } : {}),
      ...(input.timeframe ? { timeframe: TIMEFRAME_LABELS[input.timeframe] ?? input.timeframe } : {}),
      // What the person told the agent (20 Oct 2026): until then only the
      // team email carried these. The form asks for no bank or ID details.
      ...(service === "buyers-agent" && input.buyerType ? { buyer_type: buyerTypeLabel(input.buyerType)! } : {}),
      ...(service === "buyers-agent" && input.budget ? { budget: budgetLabel(input.budget)! } : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim().slice(0, 500) } : {}),
    },
  });
  // The team email names the campaign, so they know where to look in Sent 24/7.
  const delivery = `${label}: ${describeSent247(outcome)}`;
  if (outcome.kind === "accepted") return { status: "sent", reason: "accepted by the partner channel", delivery, outcome, campaign: campaign.name };
  if (outcome.kind === "rejected") {
    return { status: "held", reason: `partner channel declined it (${outcome.reason}): team to review`, delivery, outcome, campaign: campaign.name };
  }
  return { status: "held", reason: "delivery failed: team to forward by hand", delivery, outcome, campaign: campaign.name };
}

/** Prisma's unique-constraint error: a simultaneous double submit lost the race on requestKey. */
export function isUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002";
}

export async function handleIntroductionRequest(
  input: IntroRequestInput,
  attribution: LeadAttribution,
  ctx: RequestContext,
): Promise<IntroResult> {
  const duplicate = await findDuplicate(input);
  if (duplicate && duplicate.fresh.length === 0) return duplicateResult(duplicate.matched);
  const toCreate = duplicate ? { ...input, services: duplicate.fresh } : input;
  try {
    const created = await createIntroductions(toCreate, attribution, ctx);
    // Part of it was a repeat: answer with the earlier outcome for those services too.
    return duplicate ? { ...created, items: [...duplicate.matched.map(itemFrom), ...created.items] } : created;
  } catch (err) {
    // Two copies of the same submission arrived together: the first one's
    // rows exist now, so answer with them rather than an error.
    if (isUniqueViolation(err)) {
      const first = await findDuplicate(input);
      if (first) return duplicateResult(first.matched);
    }
    throw err;
  }
}

async function createIntroductions(
  input: IntroRequestInput,
  attribution: LeadAttribution,
  ctx: RequestContext,
): Promise<IntroResult> {
  const groupId = randomUUID();
  const phone = normalizePhone(input.phone) ?? input.phone.trim();
  const email = input.email.trim().toLowerCase();
  const results: IntroEmailOutcome[] = [];
  const items: IntroResultItem[] = [];
  const consentTexts: Partial<Record<IntroService, string>> = {};

  for (const service of input.services) {
    const consent = input.consents[service] === true;
    const consentText = SERVICES[service].permission;
    if (consent) consentTexts[service] = consentText;
    const proStatus: ProStatus | undefined = service === "selling-agent" ? input.sellerStatus : input.buyerStatus;
    const decision = decideIntroduction({
      service,
      state: input.state ?? null,
      suburb: input.suburb ?? null,
      timeframe: input.timeframe ?? null,
      proStatus: proStatus ?? null,
      introConsent: consent,
      buyerCampaignOn: sent247BuyerCampaignId() !== null && sent247ApiKey() !== null,
    });

    const row = await db.lead.create({
      data: {
        type: "introduction-request",
        kind: "introduction",
        journey: input.journey,
        service,
        firstName: input.firstName.trim(),
        lastName: input.lastName?.trim() || undefined,
        email,
        phone,
        suburb: input.suburb,
        state: input.state,
        propertyType: input.propertyType,
        timeframe: input.timeframe,
        stage: proStatus,
        source: input.source,
        message: [
          input.buyerType && `Buyer type: ${input.buyerType}`,
          input.budget && `Budget: ${input.budget}`,
          input.notes && `Note: ${input.notes}`,
        ]
          .filter(Boolean)
          .join(" · ") || undefined,
        introConsent: consent,
        consentText: consent ? consentText : null,
        marketingConsent: input.marketingConsent,
        preferredContact: input.preferredContact,
        bestTime: input.bestTime,
        status: "received",
        statusAt: new Date(),
        requestKey: `${input.requestKey}:${service}`,
        groupId,
        token: randomBytes(18).toString("base64url"),
        gclid: attribution.gclid ?? undefined,
        attribution: attributionJson(attribution),
        events: { create: { type: "submitted", actor: "customer", detail: { service, consent, decision: decision.action } } },
      },
      select: { id: true, token: true },
    });

    let status: IntroStatus;
    let reason: string;
    let delivery: string | null = null;
    if (decision.action === "deliver") {
      const d = await deliver(service, { ...input, phone }, row.id, consentText, attribution, ctx);
      status = d.status;
      reason = d.reason;
      delivery = d.delivery;
      await db.leadEvent.create({
        data: {
          leadId: row.id,
          type: d.status === "sent" ? "delivered" : d.outcome?.kind === "failed" ? "delivery-failed" : "held",
          actor: "system",
          detail: { channel: "sent247", campaign: d.campaign, outcome: d.outcome ? JSON.parse(JSON.stringify(d.outcome)) : { kind: "off" }, reason: d.reason },
        },
      });
    } else {
      status = decision.action === "hold" ? "held" : "not-introduced";
      reason = decision.reason;
      await db.leadEvent.create({ data: { leadId: row.id, type: status, actor: "system", detail: { reason } } });
    }
    await db.lead.update({ where: { id: row.id }, data: { status, statusReason: reason, statusAt: new Date() } });

    results.push({ leadId: row.id, service, status, reason, delivery, feedbackToken: row.token });
    const copy = outcomeCopy({ service, status, reason, areaLabel: suburbLabelFromSlug(input.suburb), contact: input.preferredContact });
    items.push({ leadId: row.id, service, status, ...copy });
  }

  const person = {
    firstName: input.firstName.trim(),
    lastName: input.lastName?.trim() || null,
    email,
    phone,
    preferredContact: input.preferredContact,
    bestTime: input.bestTime ? BEST_TIME_LABELS[input.bestTime] : null,
  };
  const emailCtx: IntroEmailContext = {
    journey: input.journey,
    state: input.state ?? null,
    suburbLabel: suburbLabelFromSlug(input.suburb),
    propertyType: input.propertyType ?? null,
    timeframe: input.timeframe ? TIMEFRAME_LABELS[input.timeframe] ?? input.timeframe : null,
    proStatus: [input.sellerStatus && `Selling: ${input.sellerStatus}`, input.buyerStatus && `Buying: ${input.buyerStatus}`].filter(Boolean).join(" · ") || null,
    buyerType: input.buyerType ?? null,
    budget: input.budget ?? null,
    notes: input.notes ?? null,
    marketingConsent: input.marketingConsent,
    consentTexts,
  };

  // The team hears about every request; the confirmation goes to the
  // person. Both through the email queue (21 Oct 2026): the rows are
  // written first and a temporary failure is retried by the cron. A
  // failure is logged, never fatal (the rows and events are the record).
  try {
    await queueAndSendNow({
      key: `team:intro:${groupId}`,
      category: "operational",
      stream: "team",
      template: "team/introduction",
      to: ANDY_EMAIL,
      cc: LEADS_CC_EMAIL,
      leadId: items[0]?.leadId ?? null,
      subject: introTeamSubject(person, emailCtx, results),
      html: buildIntroTeamEmailHtml(person, emailCtx, results, attributionRowsFor(attribution)),
      text: buildIntroTeamEmailText(person, emailCtx, results, attributionRowsFor(attribution)),
    });
  } catch (err) {
    console.error("Introduction team email failed (rows saved):", { groupId, error: err instanceof Error ? err.message : String(err) });
  }
  try {
    await queueAndSendNow({
      key: `intro:${groupId}`,
      category: "transactional",
      stream: "introduction",
      template: "introduction/confirmation",
      to: email,
      leadId: items[0]?.leadId ?? null,
      replyTo: ANDY_EMAIL,
      subject: introConfirmationSubject(results),
      html: buildIntroConfirmationHtml(person, emailCtx, results),
      text: buildIntroConfirmationText(person, emailCtx, results),
    });
  } catch (err) {
    console.error("Introduction confirmation email failed:", { groupId, error: err instanceof Error ? err.message : String(err) });
  }

  return { groupId, duplicate: false, items };
}
