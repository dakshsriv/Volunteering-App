import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isKeyValid } from "@/lib/security";
import { RssSourceAdapter } from "@/lib/intake/genericFeed";
import { OakvilleVolunteerSourceAdapter } from "@/lib/intake/oakville";
import { SOURCES } from "@/lib/intake/sources";
import { VOLUNTEER_CATEGORIES, COMMITMENT_TYPES } from "@/lib/opportunityOptions";
import type { IntakeOpportunity, SourceConfig } from "@/lib/intake/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isValid(item: IntakeOpportunity): boolean {
  if (!item.title || !item.organization || !item.link) return false;

  try {
    const url = new URL(item.link);
    if (url.protocol !== "https:") return false;
  } catch {
    return false;
  }

  if (
    !VOLUNTEER_CATEGORIES.includes(
      item.category as (typeof VOLUNTEER_CATEGORIES)[number]
    )
  ) {
    return false;
  }

  if (
    !COMMITMENT_TYPES.includes(
      item.commitment as (typeof COMMITMENT_TYPES)[number]
    )
  ) {
    return false;
  }

  return Number.isInteger(item.hours) && item.hours > 0;
}

function createAdapter(source: SourceConfig) {
  if (source.type === "rss") return new RssSourceAdapter(source);
  if (
    source.type === "html" &&
    source.id === "town-of-oakville-volunteer-opportunities"
  ) {
    return new OakvilleVolunteerSourceAdapter(source);
  }
  throw new Error(`Unsupported source type: ${source.type}`);
}

async function syncOakvilleSnapshot(
  db: NonNullable<typeof prisma>,
  source: SourceConfig,
  items: IntakeOpportunity[]
) {
  return db.$transaction(async (transaction) => {
    const storedSource = await transaction.opportunitySource.findFirst({
      where: { name: source.name, baseUrl: source.baseUrl },
    });
    const sourceRecord = storedSource
      ? await transaction.opportunitySource.update({
          where: { id: storedSource.id },
          data: {
            type: source.type,
            consentStatus: source.consentStatus,
            enabled: source.enabled,
            lastScrapedAt: new Date(),
          },
        })
      : await transaction.opportunitySource.create({
          data: {
            name: source.name,
            baseUrl: source.baseUrl,
            type: source.type,
            consentStatus: source.consentStatus,
            enabled: source.enabled,
            lastScrapedAt: new Date(),
          },
        });

    await transaction.opportunity.updateMany({
      where: {
        organization: source.organization,
        sourceUrl: source.baseUrl,
        sourceId: null,
      },
      data: { sourceId: sourceRecord.id },
    });

    const current = await transaction.opportunity.findMany({
      where: { sourceId: sourceRecord.id },
    });
    const currentByTitle = new Map(
      current.map((opportunity) => [opportunity.title, opportunity])
    );
    const activeTitles = new Set(items.map((item) => item.title));
    let created = 0;
    let updated = 0;

    for (const item of items) {
      const existing = currentByTitle.get(item.title);
      const data = {
        title: item.title,
        organization: item.organization,
        description: item.description,
        requirements: item.requirements,
        location: item.location,
        category: item.category,
        commitment: item.commitment,
        hours: item.hours,
        link: item.link,
        sourceId: sourceRecord.id,
        sourceUrl: item.sourceUrl,
        status: "approved",
      };

      if (!existing) {
        await transaction.opportunity.create({ data });
        created++;
        continue;
      }

      const changed =
        existing.title !== data.title ||
        existing.organization !== data.organization ||
        existing.description !== data.description ||
        existing.requirements !== data.requirements ||
        existing.location !== data.location ||
        existing.category !== data.category ||
        existing.commitment !== data.commitment ||
        existing.hours !== data.hours ||
        existing.link !== data.link ||
        existing.sourceId !== data.sourceId ||
        existing.sourceUrl !== data.sourceUrl ||
        existing.status !== data.status;
      if (changed) {
        await transaction.opportunity.update({
          where: { id: existing.id },
          data,
        });
        updated++;
      }
    }

    const archived = current.filter(
      (opportunity) =>
        !activeTitles.has(opportunity.title) && opportunity.status !== "closed"
    );
    if (archived.length > 0) {
      await transaction.opportunity.updateMany({
        where: { id: { in: archived.map((opportunity) => opportunity.id) } },
        data: { status: "closed" },
      });
    }

    return { created, updated, closed: archived.length };
  });
}

export async function GET(request: Request) {
  const auth = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!isKeyValid(auth ?? "", process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!prisma) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 }
    );
  }

  const summary: Record<string, number> = {};
  const syncDetails: Record<
    string,
    { created: number; updated: number; closed: number }
  > = {};
  const errors: string[] = [];

  for (const source of SOURCES) {
    if (!source.enabled || source.consentStatus !== "ok") continue;

    try {
      const adapter = createAdapter(source);
      const items = await adapter.fetch();
      const invalidItems = items.filter((item) => !isValid(item));
      if (source.type === "html" && invalidItems.length > 0) {
        throw new Error(
          `Refusing to sync snapshot with ${invalidItems.length} invalid listing(s)`
        );
      }

      if (source.type === "html") {
        const syncResult = await syncOakvilleSnapshot(prisma, source, items);
        summary[source.id] = syncResult.created;
        syncDetails[source.id] = syncResult;
        continue;
      }

      let created = 0;

      for (const item of items) {
        if (invalidItems.includes(item)) continue;

        const existing = await prisma.opportunity.findFirst({
          where: { title: item.title, organization: item.organization },
          select: { id: true },
        });

        if (existing) continue;

        await prisma.opportunity.create({
          data: {
            title: item.title,
            organization: item.organization,
            description: item.description,
            requirements: item.requirements,
            location: item.location,
            category: item.category,
            commitment: item.commitment,
            hours: item.hours,
            link: item.link,
            status: "pending",
            sourceUrl: item.sourceUrl,
          },
        });
        created++;
      }

      summary[source.id] = created;
    } catch (error) {
      errors.push(
        `${source.id}: ${error instanceof Error ? error.message : "scrape failed"}`
      );
    }
  }

  return NextResponse.json({
    ok: errors.length === 0,
    summary,
    syncDetails,
    errors,
  });
}