import { NextResponse } from "next/server";
import { applyWhere, blockedWhere, parseSince } from "@/lib/metrics";
import { prisma } from "@/lib/prisma";
import { getInternalIds } from "@/lib/teamTraffic";

export async function GET() {
  if (!prisma) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 }
    );
  }

  try {
    const since = parseSince(process.env.METRICS_SINCE);
    const internalIds = await getInternalIds(prisma);
    const where = applyWhere(internalIds, since);

    const [activeUsers, applyEvents, blockedAttempts] = await Promise.all([
      prisma.applyEvent
        .groupBy({ by: ["anonymousId"], where })
        .then((groups) => groups.length),
      prisma.applyEvent.count({ where }),
      prisma.blockedAttempt.count({ where: blockedWhere(internalIds, since) }),
    ]);

    return NextResponse.json({
      activeUsers,
      applyEvents,
      blockedAttempts,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Metrics query failed" },
      { status: 500 }
    );
  }
}